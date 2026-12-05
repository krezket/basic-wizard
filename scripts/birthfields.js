// The typed birth date and time fields.
//
// Each one accepts digits only, a fixed number of them, and a value inside
// the range the ephemeris can use. The same rules run again on the backend;
// these exist so the wizard finds out before the request goes out.

const CURRENT_YEAR = new Date().getFullYear();

const FIELDS = {
        day: { label: "Day", minDigits: 1, maxDigits: 2, min: 1, max: 31 },
        year: { label: "Year", minDigits: 4, maxDigits: 4, min: 1800, max: CURRENT_YEAR },
        hour: { label: "Hour", minDigits: 1, maxDigits: 2, min: 0, max: 23 },
        minute: { label: "Minute", minDigits: 1, maxDigits: 2, min: 0, max: 59 }
};

function digitRule(rule) {
        return rule.minDigits === rule.maxDigits
                ? `exactly ${rule.maxDigits} digits`
                : `${rule.minDigits} or ${rule.maxDigits} digits`;
}

// Keeps anything that isn't a digit out of the field, including pasted text,
// and trims to the field's length as you type.
export function attachNumericInputs() {
        Object.entries(FIELDS).forEach(([name, rule]) => {
                const input = document.getElementById(name);

                if (!input) {
                        return;
                }

                input.addEventListener("input", () => {
                        const digits = input.value.replace(/\D/g, "").slice(0, rule.maxDigits);

                        if (digits !== input.value) {
                                input.value = digits;
                        }

                        input.classList.remove("field-error");
                });
        });
}

// Returns the parsed numbers, or every complaint about what was typed.
export function readBirthFields() {
        const errors = [];
        const values = {};
        const invalid = [];

        Object.entries(FIELDS).forEach(([name, rule]) => {
                const input = document.getElementById(name);
                const raw = input ? input.value.trim() : "";

                input?.classList.remove("field-error");

                if (raw === "") {
                        errors.push(`${rule.label} is required (${rule.min}-${rule.max})`);
                } else if (!/^\d+$/.test(raw)) {
                        errors.push(`${rule.label} must be numbers only`);
                } else if (raw.length < rule.minDigits || raw.length > rule.maxDigits) {
                        errors.push(`${rule.label} must be ${digitRule(rule)}`);
                } else {
                        const number = Number(raw);

                        if (number < rule.min || number > rule.max) {
                                errors.push(`${rule.label} must be between ${rule.min} and ${rule.max}`);
                        } else {
                                values[name] = number;
                                return;
                        }
                }

                if (input) {
                        invalid.push(input);
                }
        });

        const month = Number(document.getElementById("month")?.value);

        if (!Number.isInteger(month) || month < 1 || month > 12) {
                errors.push("Month must be chosen");
        } else {
                values.month = month;
        }

        // 30 February and 31 April pass every check above
        if (values.year && values.month && values.day) {
                const probe = new Date(Date.UTC(values.year, values.month - 1, values.day));

                if (probe.getUTCMonth() !== values.month - 1 || probe.getUTCDate() !== values.day) {
                        errors.push(`${values.year}-${values.month}-${values.day} is not a real date`);
                        invalid.push(document.getElementById("day"));
                }
        }

        invalid.forEach(input => input?.classList.add("field-error"));
        invalid[0]?.focus();

        return { values, errors };
}
