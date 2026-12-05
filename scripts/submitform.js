import { getBirthPlace } from './location.js';
import { attachNumericInputs, readBirthFields } from './birthfields.js';

const H_URL = "https://basic-wizard-backend-04b2d718d7ba.herokuapp.com/api/astrologer"
// const H_URL = "http://localhost:3000/api/astrologer";

async function submitForm(submitButton) {
    const astrocon = document.querySelector('.astro-form-con');
    const sectitle = document.querySelector('.section-title');
    const resultcon = document.querySelector('.results-con');

    // One record, written only after its coordinates were validated.
    const place = getBirthPlace();

    if (!place) {
        alert("Silly Goose Alert: pick your city of birth first.");
        return;
    }

    const { values, errors } = readBirthFields();

    if (errors.length > 0) {
        alert(`Check your birth date and time:\n${errors.join('\n')}`);
        return;
    }

    // Named fields only, so the dropdown search boxes stay out of the payload.
    const formValues = {};

    document.querySelectorAll('form input[name], form select[name]').forEach(field => {
        formValues[field.name] = field.value;
    });

    // Validated numbers, not raw strings
    Object.assign(formValues, values);

    // Full precision. Rounding these moves the ascendant and every house cusp.
    formValues.latitude = place.latitude;
    formValues.longitude = place.longitude;
    formValues.city = place.name;
    formValues.nation = place.countryCode;

    // The birth place's zone, not the visitor's. Null lets the backend
    // derive it from the coordinates.
    formValues.timezone = place.timezone;

    if (submitButton) {
        submitButton.disabled = true;
    }

    try {
        const response = await fetch(H_URL, {
            method: 'POST',
            body: JSON.stringify(formValues),
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            const problem = await response.json().catch(() => null);
            const details = problem?.details;

            alert(Array.isArray(details) && details.length
                ? `Could not cast the chart:\n${details.join('\n')}`
                : 'An error occurred while sending.');
            return;
        }

        const data = await response.json();
        const subject = data.chart_data.subject;
        const bodies = [
            'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter',
            'saturn', 'uranus', 'neptune', 'pluto', 'ascendant',
            'descendant', 'chiron', 'mean_lilith'
        ];

        bodies.forEach(body => {
            const celestialObject = subject[body];
            const element = document.getElementById(body);

            if (element && celestialObject) {
                element.textContent = `${celestialObject.sign} ${celestialObject.emoji}`;
            }
        });

        // Set the SVG
        document.getElementById('svg-container').innerHTML = data.chart;
        sectitle.classList.add('gone')
        astrocon.classList.add('gone')
        resultcon.classList.add('active')

        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "smooth",
        })
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while sending.');
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
};

document.addEventListener("DOMContentLoaded", () => {
    attachNumericInputs();

    const submitButton = document.querySelector('#submit-chart');

    if (submitButton) {
        submitButton.addEventListener('click', () => submitForm(submitButton));
    }
});
