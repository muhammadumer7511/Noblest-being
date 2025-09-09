/* Sidebar toggle functionality for mobile navigation */
const menuBtn = document.querySelector('.menu-btn');
const sidebar = document.querySelector('.sidebar');
const closeBtn = document.querySelector('.close-btn');

// Ensure required DOM elements exist before adding event listeners
if (menuBtn && sidebar && closeBtn) {
    // Open sidebar when menu button is clicked
    menuBtn.addEventListener('click', function() {
        sidebar.classList.add('active');
    });

    // Close sidebar when close button is clicked
    closeBtn.addEventListener('click', function() {
        sidebar.classList.remove('active');
    });

    // Close sidebar when clicking outside of it
    document.addEventListener('click', function(event) {
        if (!sidebar.contains(event.target) && !menuBtn.contains(event.target) && sidebar.classList.contains('active')) {
            sidebar.classList.remove('active');
        }
    });
}

/* Carousel and slider functionality */
document.addEventListener("DOMContentLoaded", () => {
    // Add loading class to body for initial page load
    document.body.classList.add("loading");

    // Select carousel-related DOM elements
    const carousel = document.querySelector(".carousel-wrapper");
    const carouselSlides = document.querySelectorAll(".carousel-slide");
    const carouselButtons = document.querySelectorAll("button.slider-nav");
    const sliderScrollbar = document.querySelector(".carousel-scrollbar");
    const sliderScrollbarThumb = document.querySelector(".carousel-scrollbar .scrollbar-thumb");

    // Calculate maximum scrollable width for carousel
    let carouselMaxScroll = carousel.scrollWidth - carousel.clientWidth;

    // Resize scrollbar thumb based on carousel width
    const resizeScrollbarThumb = () => {
        sliderScrollbarThumb.style.width = `${(carousel.clientWidth / carousel.scrollWidth) * 100}%`;
    };

    resizeScrollbarThumb();

    // Initialize variables for carousel configuration
    let interval;
    let spaceBetween = 8; // Gap between slides in pixels
    let slideWidth = 144; // Width of each slide in pixels
    let slidesPerView = Math.floor(carousel.clientWidth / (slideWidth + spaceBetween));

    // Show or hide navigation buttons based on carousel scroll position
    const hideShowSliderNavButtons = (sliderElement) => {
        if (sliderElement) {
            document.body.classList.toggle("slider-start", sliderElement.scrollLeft - 3 <= 0);
            document.body.classList.toggle("slider-end", sliderElement.scrollLeft + sliderElement.offsetWidth + 3 >= sliderElement.scrollWidth);
        } else {
            console.error("sliderElement is not defined");
        }
    };

    // Variables for scrollbar dragging
    let startX, thumbPosition, isMouseDown = false;

    // Update scrollbar thumb position based on carousel scroll
    const positionScrollbarThumb = () => {
        const scrollPositionX = carousel.scrollLeft;
        const thumbPositionX = (scrollPositionX / carouselMaxScroll) * (sliderScrollbar.clientWidth - sliderScrollbarThumb.offsetWidth);
        sliderScrollbarThumb.style.left = `${thumbPositionX}px`;
    };

    // Lazy-load carousel images using IntersectionObserver
    if (carouselSlides && carouselSlides.length > 0) {
        let intersectionObserver = new IntersectionObserver(
            (entries) => {
                console.log(entries); // Log entries for debugging
                entries.map((slide) => {
                    console.log("slide.intersectionRatio:", slide.intersectionRatio); // Log intersection ratio
                    if (slide.isIntersecting) {
                        let image = new Image();
                        image.src = slide.target.dataset.imageSrc;
                        image.className = "carousel-image";
                        image.onload = (event) => {
                            slide.target.prepend(image);
                            let index = parseInt(slide.target.dataset.index);
                            index = index % slidesPerView;
                            window.setTimeout(() => {
                                slide.target.classList.add('loaded');
                            }, (500 * index));
                            intersectionObserver.unobserve(slide.target);
                        };
                    }
                });
            },
            { root: carousel }
        );

        // Observe each slide for visibility
        carouselSlides.forEach((slide) => {
            intersectionObserver.observe(slide);
        });
    }

    // Update navigation and scrollbar on carousel scroll
    if (carousel) {
        carousel.addEventListener("scroll", (event) => {
            let sliderWrapper = event.target || carousel;
            hideShowSliderNavButtons(sliderWrapper);
            positionScrollbarThumb();
        });

        hideShowSliderNavButtons(carousel);
    }

    // Handle navigation button clicks for carousel scrolling
    if (carouselButtons && carouselButtons.length > 0) {
        carouselButtons.forEach((button) => {
            button.addEventListener("click", (event) => {
                event.preventDefault();
                let direction = event.target.id === "prev" ? -1 : 1;
                let slidesPerView = Math.floor(carousel.clientWidth / (slideWidth + spaceBetween));
                let amountToScroll = (slideWidth + spaceBetween) * slidesPerView;
                carousel.scrollLeft += Math.floor(amountToScroll * direction);
            });
        });
    }

    // Handle scrollbar thumb dragging
    if (sliderScrollbarThumb) {
        sliderScrollbarThumb.addEventListener("mousedown", (event) => {
            event.preventDefault();
            isMouseDown = true;
            sliderScrollbarThumb.classList.add("dragging");
            carousel.classList.add("dragging");
            startX = event.clientX;
            thumbPosition = event.target.offsetLeft;
        });

        // Update carousel scroll position while dragging scrollbar thumb
        document.addEventListener("mousemove", (event) => {
            if (!isMouseDown) return;
            event.preventDefault();
            const deltaX = event.clientX - startX;
            const newThumbPosition = thumbPosition + deltaX;
            const maxThumbPosition = sliderScrollbar.getBoundingClientRect().width - sliderScrollbarThumb.offsetWidth;
            const thumbPositionX = Math.max(0, Math.min(maxThumbPosition, newThumbPosition));
            const sliderScrollLeft = (thumbPositionX / maxThumbPosition) * carouselMaxScroll;
            sliderScrollbarThumb.style.left = `${thumbPositionX}px`;
            carousel.scrollLeft = sliderScrollLeft;
        });

        // Stop dragging on mouse release
        const stopScrolling = (event) => {
            event.preventDefault();
            isMouseDown = false;
            sliderScrollbarThumb.classList.remove("dragging");
            carousel.classList.remove("dragging");
        };

        document.addEventListener("mouseup", stopScrolling);
    }

    // Update carousel on window resize
    window.onresize = function () {
        carouselMaxScroll = carousel.scrollWidth - carousel.clientWidth;
        slideWidth = 144;
        slidesPerView = Math.floor(carousel.clientWidth / slideWidth);
        resizeScrollbarThumb();
        positionScrollbarThumb();
    };
});

// Handle page load to remove loading state
window.onload = function () {
    if (document.body.classList.contains("loading")) {
        document.body.classList.add("loaded");
    } else {
        setTimeout(() => {
            document.body.classList.add("loaded");
        }, 1000);
    }
};

/* Slider functionality for quote slides */
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');

// Show the active slide based on index
function showSlide(index) {
    slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
    });
}

// Navigate between slides
function changeSlide(direction) {
    currentSlide += direction;
    if (currentSlide >= slides.length) {
        currentSlide = 0;
    } else if (currentSlide < 0) {
        currentSlide = slides.length - 1;
    }
    showSlide(currentSlide);
}