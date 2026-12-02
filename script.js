// Playlist Collection

const playlists = [
    {
        id: 1,
        name: "Perspective",
        pinned: true,
        order: 1
    },
    {
        id: 2,
        name: "Jquery hater",
        pinned: true,
        order: 2
    },
    {
        id: 3,
        name: "Workout Mix",
        pinned: true,
        order: 3
    }
];

// Sidbar Display Settings

let sidebarPinnedLimit = 3;

// Render Pinned Playlists

function renderPinnedPlaylists() {
    const mainPinnedList = document.querySelector("#mainPinnedList");
    const sidebarPinnedList = $("#sidebarPinnedList");

    mainPinnedList.innerHTML = "";
    sidebarPinnedList.empty();

    const pinnedPlaylists = playlists
        .filter(playlist => playlist.pinned)
        .sort((a, b) => a.order - b.order);

        pinnedPlaylists.forEach(playlist => {
            const card = document.createElement("div");
            card.className = "col-12 col-md-4";

            const cardContent = document.createElement("div");
            cardContent.className = "ratio ratio-16x9";

            card.appendChild(cardContent);
            cardContent.textContent = playlist.name;

            mainPinnedList.appendChild(card);

            

        });

        // Sidebar loop

        pinnedPlaylists
            .slice(0, sidebarPinnedLimit)
            .forEach(playlist => {
                const sidebarCard = $("<div>");
                sidebarCard.addClass("ratio ratio-1x1");
                sidebarCard.text(playlist.name)
                sidebarPinnedList.append(sidebarCard);
            });
}

renderPinnedPlaylists();

$("#sidebarPinnedLimitInput").on("input", function () {
   const inputValue = Number ($(this).val());

   sidebarPinnedLimit = Math.max(0, Math.min(20, inputValue));

   $(this).val(sidebarPinnedLimit);

    renderPinnedPlaylists();
});

// Toggle Sidebar Customisation Panel

$("#customiseSidebarBtn").on("click", function () {

    const panel = $("#sidebarCustomisePanel");

    const isHidden = panel.prop("hidden");

    panel.prop("hidden", !isHidden);

    $(this).text(isHidden ? "Done" : "Customise");

    $(this).attr("aria-expanded", String(isHidden));
});
