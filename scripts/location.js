// Single source of truth for the selected place of birth.
//
// Coordinates and the city label are written together as one record, so the
// UI can never show a city whose coordinates belong to a different place.

const KEY = "birthPlace";

// Older versions stored these as loose, independently written keys.
// Drop them so a returning visitor can't submit stale coordinates.
["id", "latitude", "longitude"].forEach(key => localStorage.removeItem(key));

function toCoordinate(value, limit) {
        const number = typeof value === "string" ? Number(value.trim()) : Number(value);

        if (!Number.isFinite(number) || Math.abs(number) > limit) {
                return null;
        }

        return number;
}

function toTimeZone(value) {
        if (typeof value !== "string" || value.trim() === "") {
                return null;
        }

        try {
                // Throws RangeError if the browser doesn't recognise the zone.
                new Intl.DateTimeFormat("en-US", { timeZone: value.trim() });
                return value.trim();
        } catch {
                return null;
        }
}

// Builds the record from a city search result plus its details response.
// Throws when the details response carries no usable coordinates, so the
// caller has to deal with the failure instead of storing "undefined".
export function setBirthPlace(city, details) {
        const latitude = toCoordinate(details?.latitude, 90);
        const longitude = toCoordinate(details?.longitude, 180);

        if (latitude === null || longitude === null) {
                throw new Error(`No usable coordinates for city ${city?.id}`);
        }

        const place = {
                cityId: city.id,
                name: city.name,
                label: city.state_name ? `${city.name}, ${city.state_name}` : city.name,
                countryCode: localStorage.getItem("country_code"),
                latitude,
                longitude,
                // The birth place's own zone, when the details API provides it.
                // Otherwise the backend derives it from the coordinates.
                timezone: toTimeZone(details?.timezone)
        };

        localStorage.setItem(KEY, JSON.stringify(place));
        return place;
}

// Returns the stored record, or null if nothing valid is stored.
export function getBirthPlace() {
        let place;

        try {
                place = JSON.parse(localStorage.getItem(KEY));
        } catch {
                return null;
        }

        if (!place || toCoordinate(place.latitude, 90) === null || toCoordinate(place.longitude, 180) === null) {
                return null;
        }

        return place;
}

export function clearBirthPlace() {
        localStorage.removeItem(KEY);
}
