import { getCountry } from '../API/countrySearchAPI.js';
import { clearBirthPlace } from './location.js';

document.addEventListener("DOMContentLoaded", () => {
        const dropdown = document.querySelector(".dropdown-box");
        const selectedInput = document.querySelector(".selected-item input");
        const selectedInput2 = document.querySelector(".selected-item-2 input");
        const searchInput = document.querySelector(".search-input input");
        const listContainer = document.querySelector(".dropdown-content ul");
        const listContainer2 = document.querySelector(".dropdown-content-2 ul");
        const submitButton = document.querySelector("#submit-chart");
        const preName = localStorage.getItem("country_name")
        const preID = localStorage.getItem("country_id")
        let debounceTimer;

        if (!preName && !preID) {
                localStorage.setItem("country_id", "233");
                localStorage.setItem("country_name", "United States");
                localStorage.setItem("country_code", "US");
        } else {
                selectedInput.value = preName;
        }

        // 1. Toggle dropdown & close when clicking outside
        document.addEventListener("click", (e) => {
                const isClickInside = dropdown.contains(e.target);

                if (!isClickInside) {
                        dropdown.classList.remove("active");
                } else if (e.target.closest(".selected-item")) {
                        dropdown.classList.toggle("active");

                        // Focus search input when opened
                        if (dropdown.classList.contains("active")) {
                                setTimeout(() => searchInput.focus(), 50);
                        }
                }
        });

        // 2. Handle Item Selection via Event Delegation
        // We attach the listener to the UL, so it works even after the API replaces the LIs
        listContainer.addEventListener("click", (e) => {
                const item = e.target.closest(".dropdown-item");

                if (item && !item.classList.contains("no-results")) {
                        // Update input value
                        selectedInput.value = item.textContent;

                        if (item.dataset.fullObject) {
                                const fullData = JSON.parse(item.dataset.fullObject);

                                localStorage.setItem("country_id", fullData.id);
                                localStorage.setItem("country_name", fullData.name);
                                localStorage.setItem("country_code", fullData.iso2);

                                // The old city belongs to the old country: drop its
                                // coordinates and lock submit until a new city is picked.
                                clearBirthPlace();

                                if (submitButton) {
                                        submitButton.disabled = true;
                                }

                                selectedInput2.value = "Select";
                                listContainer2.innerHTML = '<li class="dropdown-item-2 active">Select</li>';
                        } else {
                                console.log("Selected text:", item.textContent);
                        }

                        // Close dropdown and clear search
                        dropdown.classList.remove("active");
                        searchInput.value = "";
                }
        });

        // 3. API Call with Debounce
        searchInput.addEventListener("input", (e) => {
                const searchValue = e.target.value;

                clearTimeout(debounceTimer);

                debounceTimer = setTimeout(async () => {
                        // Reset to default if input is empty
                        if (searchValue.trim() === "") {
                                listContainer.innerHTML = '<li class="dropdown-item active">Select</li>';
                                return;
                        }

                        try {
                                // Pass the search value to your API
                                const apiResponse = await getCountry(searchValue);
                                renderDropdownItems(apiResponse);
                        } catch (error) {
                                console.error("Failed to fetch countries:", error);
                                listContainer.innerHTML = '<li class="dropdown-item no-results">Error loading data</li>';
                        }
                }, 200); // Waits 200ms after user stops typing
        });

        // 4. Render Dynamic Items
        function renderDropdownItems(countries) {
                listContainer.innerHTML = ""; // Clear current list

                // Handle empty API results
                if (!countries || countries.length === 0) {
                        listContainer.innerHTML = '<li class="dropdown-item no-results">No results found</li>';
                        return;
                }

                // Generate new list items
                countries.forEach(country => {
                        const li = document.createElement("li");
                        li.className = "dropdown-item";
                        li.textContent = country.name || country;
                        li.dataset.fullObject = JSON.stringify(country);
                        listContainer.appendChild(li);
                });
        }
});
