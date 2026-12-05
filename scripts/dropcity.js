import { getCity } from '../API/citySearchAPI.js';
import { getCityDetails } from '../API/citydetailsAPI.js';
import { setBirthPlace, getBirthPlace, clearBirthPlace } from './location.js';

document.addEventListener("DOMContentLoaded", () => {
        const dropdown = document.querySelector(".dropdown-box-2");
        const selectedInput = document.querySelector(".selected-item-2 input");
        const searchInput = document.querySelector(".search-input-2 input");
        const listContainer = document.querySelector(".dropdown-content-2 ul");
        const submitButton = document.querySelector("#submit-chart");
        let debounceTimer;

        // The submit button stays locked until coordinates have actually arrived.
        function setSubmitEnabled(enabled) {
                if (submitButton) {
                        submitButton.disabled = !enabled;
                }
        }

        // Restore the previously selected city so the label and the stored
        // coordinates always describe the same place.
        const storedPlace = getBirthPlace();

        if (storedPlace) {
                selectedInput.value = storedPlace.label;
                setSubmitEnabled(true);
        } else {
                setSubmitEnabled(false);
        }

        // 1. Toggle dropdown & close when clicking outside
        document.addEventListener("click", (e) => {
                const isClickInside = dropdown.contains(e.target);

                if (!isClickInside) {
                        dropdown.classList.remove("active");
                } else if (e.target.closest(".selected-item-2")) {
                        dropdown.classList.toggle("active");

                        // Focus search input when opened
                        if (dropdown.classList.contains("active")) {
                                setTimeout(() => searchInput.focus(), 50);
                        }
                }
        });

        // 2. Handle Item Selection via Event Delegation
        // We attach the listener to the UL, so it works even after the API replaces the LIs
        listContainer.addEventListener("click", async (e) => {
                const item = e.target.closest(".dropdown-item-2");

                if (item && !item.classList.contains("no-results")) {
                        // Close dropdown and clear search
                        dropdown.classList.remove("active");
                        searchInput.value = "";

                        if (!item.dataset.fullObject) {
                                return;
                        }

                        const city = JSON.parse(item.dataset.fullObject);

                        // Lock submit for the whole round trip. Without this the
                        // form can be sent while the previous city's coordinates
                        // are still the ones in storage.
                        clearBirthPlace();
                        setSubmitEnabled(false);
                        selectedInput.value = "Loading...";

                        try {
                                const details = await getCityDetails(city.id);
                                const place = setBirthPlace(city, details);
                                selectedInput.value = place.label;
                                setSubmitEnabled(true);
                        } catch (error) {
                                console.error("Failed to fetch city details:", error);
                                selectedInput.value = "Select";
                                alert("Could not look up that city's coordinates. Please pick it again.");
                        }
                }
        });

        // 3. API Call with Debounce
        searchInput.addEventListener("input", (e) => {
                const searchValue = e.target.value;
                const countryID = localStorage.getItem("country_id");

                clearTimeout(debounceTimer);

                debounceTimer = setTimeout(async () => {
                        // Reset to default if input is empty
                        if (searchValue.trim() === "") {
                                listContainer.innerHTML = '<li class="dropdown-item-2 active">Select</li>';
                                return;
                        }

                        try {
                                // Query and country filter are separate parameters now
                                const apiResponse = await getCity(searchValue, countryID);
                                renderDropdownItems(apiResponse);
                        } catch (error) {
                                console.error("Failed to fetch cities:", error);
                                listContainer.innerHTML = '<li class="dropdown-item-2 no-results">Error loading data</li>';
                        }
                }, 200);
        });

        // 4. Render Dynamic Items
        function renderDropdownItems(cities) {
                listContainer.innerHTML = ""; // Clear current list

                // Handle empty API results
                if (!cities || cities.length === 0) {
                        listContainer.innerHTML = '<li class="dropdown-item-2 no-results">No results found</li>';
                        return;
                }

                // Generate new list items
                cities.forEach(city => {
                        const li = document.createElement("li");
                        li.className = "dropdown-item-2";
                        li.textContent = city.state_name ? `${city.name}, ${city.state_name}` : city.name;
                        li.dataset.fullObject = JSON.stringify(city);
                        listContainer.appendChild(li);
                });
        }
});
