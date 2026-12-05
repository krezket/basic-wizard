const H_URL = "https://basic-wizard-backend-04b2d718d7ba.herokuapp.com/api/countries"
// const H_URL = "http://localhost:3000/api/countries";

export async function getCountry(searchQuery) {
        const params = new URLSearchParams({ q: searchQuery });

        const response = await fetch(`${H_URL}?${params}`);

        if (!response.ok) {
                throw new Error(`Country search failed with status ${response.status}`);
        }

        return response.json();
}
