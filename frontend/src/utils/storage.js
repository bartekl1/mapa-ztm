export default class Storage {
    #values = {};

    #hasValue(key) {
        return this.#values.hasOwnProperty(key);
    }
    #createEmptyValue(key) {
        this.#values[key] = {
            value: undefined,
            listeners: [],
        };
    }

    addChangeListener(key, func, start = false) {
        if (!this.#hasValue(key)) this.#createEmptyValue(key);
        this.#values[key].listeners.push(func);
        if (start) func({key: key, newValue: this.#values[key].value});
    }
    setValue(key, value) {
        if (!this.#hasValue(key)) this.#createEmptyValue(key);
        this.#values[key].value = value;
        this.#values[key].listeners.forEach(listener => { listener({key: key, newValue: value}); });
    }
    getValue(key) {
        if (!this.#hasValue(key)) return undefined;
        return this.#values[key].value;
    }
}
