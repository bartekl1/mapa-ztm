const iconSizes = [48, 72, 96, 128, 192, 384, 512, 1024];

export default {
    name: "Mapa pojazdów ZTM Poznań",
    short_name: "Mapa ZTM",
    description: "Nieoficjalna mapa pojazdów ZTM Poznań",
    theme_color: "#004400",
    background_color: "#004400",
    icons: iconSizes.map((res) => { return {
            src: `/icons/icon_x${res}.png`,
            sizes: `${res}x${res}`,
            type: "image/png",
            purpose: "any",
        }; }).concat(iconSizes.map((res) => { return {
            src: `/maskable_icons/maskable_icon_x${res}.png`,
            sizes: `${res}x${res}`,
            type: "image/png",
            purpose: "maskable",
        }; })),
    screenshots: [
        {
            src: "/screenshots/main_desktop.webp",
            sizes: "1920x1080",
            type: "image/webp",
            formFactor: "wide",
            label: "Główny widok aplikacji",
        },
        {
            src: "/screenshots/main_alt_desktop.webp",
            sizes: "1920x1080",
            type: "image/webp",
            formFactor: "wide",
            label: "Główny widok aplikacji (alternatywny styl mapy)",
        },
        {
            src: "/screenshots/tracking_desktop.webp",
            sizes: "1920x1080",
            type: "image/webp",
            formFactor: "wide",
            label: "Śledzenie pojazdu na mapie",
        },
        {
            src: "/screenshots/main_mobile.webp",
            sizes: "400x900",
            type: "image/webp",
            formFactor: "narrow",
            label: "Główny widok aplikacji",
        },
        {
            src: "/screenshots/main_alt_mobile.webp",
            sizes: "400x900",
            type: "image/webp",
            formFactor: "narrow",
            label: "Główny widok aplikacji (alternatywny styl mapy)",
        },
        {
            src: "/screenshots/tracking_mobile.webp",
            sizes: "400x900",
            type: "image/webp",
            formFactor: "narrow",
            label: "Śledzenie pojazdu na mapie",
        },
    ],
};
