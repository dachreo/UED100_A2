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

let isCustomising = false;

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

            card.dataset.playlistId = playlist.id;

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

                const sidebarRow = $("<div>");
                sidebarRow.addClass("d-flex align-items-center gap-2");

                const sidebarCard = $("<div>");
                sidebarRow.append(sidebarCard);

               
                sidebarCard.addClass("sidebar-playlist-artwork");

                const sidebarName = $("<span>");

                sidebarName.text(playlist.name);
                sidebarName.addClass("text-truncate");

                sidebarRow.append(sidebarName);

                sidebarPinnedList.append(sidebarRow);

                if (isCustomising) {
                    const editButton = $("<button>");

                    editButton.attr("type", "button");
                    editButton.addClass("btn btn-sm btn-outline-light");
                    editButton.text("Move");

                    editButton.append(editbutton);
                }
            });
}

renderPinnedPlaylists();

$("#sidebarPinnedLimitInput").on("input", function () {
   const inputValue = Number ($(this).val());

   sidebarPinnedLimit = Math.max(0, Math.min(20, inputValue));

   $(this).val(sidebarPinnedLimit);

    renderPinnedPlaylists();
});

// Update Playlist Order

function updatePlaylistOrder(playlistId, newOrder) {
    
    const pinnedPlaylists = playlists
        .filter(playlist => playlist.pinned)
        .sort((a, b) => a.order - b.order);

        const currentIndex = pinnedPlaylists.findIndex(
            playlist => playlist.id === playlistId
    );

    if (currentIndex === -1) {
        return;
    }

    const newIndex = Math.max (
        0,
        Math.min(pinnedPlaylists.length - 1, newOrder -1)
    );

    const [movedPlaylist] = pinnedPlaylists.splice(currentIndex, 1);

    pinnedPlaylists.splice(newIndex, 0, movedPlaylist);

    pinnedPlaylists.forEach((playlist, index) => {
        playlist.order = index + 1;
    });

    renderPinnedPlaylists();
}

// Toggle Sidebar Customisation Panel

$("#customiseSidebarBtn").on("click", function () {

    const panel = $("#sidebarCustomisePanel");

    const isHidden = panel.prop("hidden");

    isCustomising = isHidden;

    panel.prop("hidden", !isHidden);

    $(this).text(isHidden ? "Done" : "Customise");

    $(this).attr("aria-expanded", String(isHidden));

    renderPinnedPlaylists();
});


// Adding a draggable edge for the sidebar

const sidebarResizeHandle = document.querySelector("#sidebarResizeHandle");

console.log("Resize handle:", sidebarResizeHandle);

$(sidebarResizeHandle).on("pointerdown", function () {
    console.log("DIVIDER CLICKED!");
});

let isResizing = false;

$(sidebarResizeHandle).on("pointerdown", function(event) {
    if (event.button !==0) return;

    isResizing = true;

    sidebarResizeHandle.setPointerCapture(event.originalEvent.pointerId);
});

$(sidebarResizeHandle).on("pointermove", function(event) {
    if (!isResizing) return;

    const newWidth = Math.max(240, Math.min(520, event.clientX));

    $("#sidebar").css("width", `${newWidth}px`);
});

$(sidebarResizeHandle).on("pointerup pointercancel", function() {
    isResizing = false;
});
