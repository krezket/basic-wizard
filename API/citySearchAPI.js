const H_URL = "https://basic-wizard-backend-04b2d718d7ba.herokuapp.com/api/cities"
// const H_URL = "http://localhost:3000/api/cities";

export async function getCity(searchQuery, countryId) {
        // Encoded properly so a city name containing & or # can't corrupt the query.
        const params = new URLSearchParams({ q: searchQuery });

        if (countryId) {
                params.set("country_id", countryId);
        }

        const response = await fetch(`${H_URL}?${params}`);

        if (!response.ok) {
                throw new Error(`City search failed with status ${response.status}`);
        }

        return response.json();
}
