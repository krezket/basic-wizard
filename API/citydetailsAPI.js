const H_URL = "https://basic-wizard-backend-04b2d718d7ba.herokuapp.com/api/citydetails/"
// const H_URL = "http://localhost:3000/api/citydetails/";

// Throws on failure. Returning an empty value here used to end up stored as
// the literal string "undefined", which then passed every truthiness check.
export async function getCityDetails(id) {
        const response = await fetch(`${H_URL}${encodeURIComponent(id)}`);

        if (!response.ok) {
                throw new Error(`City details failed with status ${response.status}`);
        }

        return response.json();
}
