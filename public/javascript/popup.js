// Add event listener to the login button that opens the popup when clicked
document.querySelector("#log_button").addEventListener("click", function () {
    document.querySelector(".popup").classList.add("active");
});

// Add event listener to the close button that closes the popup when clicked
document.querySelector(".popup .close_btn").addEventListener("click", function () {
    document.querySelector(".popup").classList.remove("active");
});