import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import "./variables.css";

import App from "./ui/App.jsx";
import Map from "./map/map.js";
import Storage from "./utils/storage.js";
import ConnectionManager from "./utils/websocket.js";
import appInfo from "./appInfo";
import { watchThemeChange } from "./utils/theme.js";
import { toaster } from "./ui/Toaster.jsx";

function main() {
    let storage = new Storage();

    storage.setValue("appReady", false);
    storage.setValue("receivedWelcomeMessage", false);
    storage.setValue("receivedVehiclePositions", false);

    if (!window.navigator.onLine) {
        storage.setValue("loadingError", "offline");
        window.addEventListener("online", () => {
            window.location.reload();
        });
    }

    setTimeout(() => {
        if (!storage.getValue("receivedWelcomeMessage")) storage.setValue("loadingError", "connection");
    }, 15_000);
    setTimeout(() => {
        if (!storage.getValue("receivedVehiclePositions")) storage.setValue("loadingError", "vehicles");
    }, 90_000);

    const socket = new ConnectionManager();
    socket.addErrorListener((event) => {
        if (!storage.getValue("receivedWelcomeMessage")) storage.setValue("loadingError", "connection");
    });
    socket.addMessageListener("welcome", (data) => {
        storage.setValue("receivedWelcomeMessage", true);
        if (data.version !== appInfo.version) {
            if (sessionStorage.getItem("updateTargetVersion") !== data.version) {
                console.log("updating")
                sessionStorage.setItem("updateTargetVersion", data.version);
                window.location.reload(true);
            } else {
                console.error("Update failed");
            }
        }
        if (sessionStorage.getItem("updateTargetVersion") === appInfo.version) {
            sessionStorage.removeItem("updateTargetVersion");
            toaster.create({
                description: "Zaktualizowano aplikację",
                type: "success",
                duration: 2000,
            });
        }
    });
    socket.addMessageListener("vehicles", (data) => {
        storage.setValue("receivedVehiclePositions", true);
        storage.setValue("vehicles", data.vehicles);
        if (!storage.getValue("appReady")) storage.setValue("appReady", true);
    });
    socket.addMessageListener(["trip", "vehicle"], (data) => {
        const entityType = data.msg;
        if (storage.getValue("selectedVehicle")[entityType] === data[entityType + "_id"]) {
            storage.setValue("selectedVehicleData-" + entityType, data[entityType])
        }
        if (entityType === "trip") {
            if (data.trip === null) storage.setValue("selectedVehicleData-trip-status", "error");
            else storage.setValue("selectedVehicleData-trip-status", "ready");
        }
    });
    socket.addEventListener("disconnected", (e) => { 
        const toastID = toaster.create({
            description: "Rozłączono. Łączenie ponownie...",
            type: "error",
            duration: Infinity,
        });
        storage.setValue("disconnectedToastID", toastID);
    });
    socket.addEventListener("reconnected", (e) => {
        toaster.create({
            description: "Połączono ponownie",
            type: "success",
            duration: 2000,
        });
        toaster.dismiss(storage.getValue("disconnectedToastID"));
    });

    watchThemeChange((e) => {
        if (e.mapDarkTheme) document.querySelector("#map").classList.add("map-dark");
        else document.querySelector("#map").classList.remove("map-dark");
    }, true);

    let map = new Map("map", storage);

    storage.addChangeListener("selectedVehicle", (e) => {
        storage.setValue("selectedVehicleData-trip-status", "loading");
        storage.setValue("selectedVehicleData-trip", null);
        storage.setValue("selectedVehicleData-vehicle", null);
        if (e.newValue !== null && e.newValue !== undefined) {
            socket.send({msg: "trip", trip_id: e.newValue.trip});
            socket.send({msg: "vehicle", vehicle_id: e.newValue.vehicle});
        }
    });

    createRoot(document.getElementById("react-root")).render(
        <StrictMode>
            <App storage={storage} />
        </StrictMode>,
    );
}

main();
