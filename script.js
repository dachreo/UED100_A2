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

const savedPlaylistOrder = JSON.parse(
    localStorage.getItem("playlistOrder") || "[]"
);

savedPlaylistOrder.forEach(saved => {
    const playlist = playlists.find(p => p.id === saved.id);

    if (playlist) {
        playlist.order = saved.order;
    }
});

// Sidbar Display Settings

let sidebarPinnedLimit = 3;

let sidebarArtworkSize = localStorage.getItem("sidebarArtworkSize") || "large";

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

                sidebarCard.addClass(`artwork-${sidebarArtworkSize}`);

                const sidebarName = $("<span>");

                sidebarName.text(playlist.name);
                sidebarName.addClass("text-truncate");

                sidebarRow.append(sidebarName);

                sidebarPinnedList.append(sidebarRow);

                if (isCustomising) {
                    const dragHandle = $("<span>")

                    .addClass ("playlist-drag-handle")
                    .attr("aria-label", "Drag to reorder playlist")
                    .html('<i data-lucide="grip-vertical"></i>');

                    sidebarRow.prepend(dragHandle);
                }
                lucide.createIcons();
            });
}

renderPinnedPlaylists();

const sidebarSortable = Sortable.create(
    document.querySelector("#sidebarPinnedList"),
    {
        animation: 150,
        disabled: true,

        onEnd: function (event) {
            if (event.oldIndex === event.newIndex) return;

            const pinnedPlaylists = playlists
                .filter(playlist => playlist.pinned)
                .sort((a, b) => a.order - b.order);

            const movedPlaylist = pinnedPlaylists[event.oldIndex];

            updatePlaylistOrder(movedPlaylist.id, event.newIndex + 1);
        }
    }
);

$("#sidebarPinnedLimitInput").on("input", function () {
   const inputValue = Number ($(this).val());

   sidebarPinnedLimit = Math.max(0, Math.min(20, inputValue));

   $(this).val(sidebarPinnedLimit);

    renderPinnedPlaylists();
});

$("#sidebarArtworkSize").val(sidebarArtworkSize);

$("#sidebarArtworkSize").on("change", function() {
    sidebarArtworkSize = $(this).val();

    localStorage.setItem("sidebarArtworkSize", sidebarArtworkSize);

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

    localStorage.setItem(
        "playlistOrder",
        JSON.stringify(playlists.map(playlist => ({
            id: playlist.id,
            order: playlist.order
        })))
    );

    renderPinnedPlaylists();
}

// Toggle Sidebar Customisation Panel

$("#customiseSidebarBtn").on("click", function () {

    const panel = $("#sidebarCustomisePanel");

    const isHidden = panel.prop("hidden");

    isCustomising = isHidden;

    sidebarSortable.option("disabled", !isCustomising);

    console.log("Customising:", isCustomising);
    console.log("Dragging disabled:", sidebarSortable.option("disabled"));

    panel.prop("hidden", !isHidden);

    $(this).attr("aria-expanded", String(isHidden));

    renderPinnedPlaylists();
});


// Adding a draggable edge for the sidebar

const sidebarResizeHandle = document.querySelector("#sidebarResizeHandle");

let isResizing = false;

    const savedSidebarWidth = localStorage.getItem("sidebarWidth");

    if (savedSidebarWidth !== null) {
        const width = Math.max(240, Math.min(520, Number(savedSidebarWidth))
    );

    if (Number.isFinite(width)) {
        $("#sidebar").css("width", `${width}px`);

        $(sidebarResizeHandle).attr("aria-valuenow", Math.round(width));
    }
}

$(sidebarResizeHandle).on("pointerdown", function(event) {
    if (event.button !==0) return;

    isResizing = true;

    sidebarResizeHandle.setPointerCapture(event.originalEvent.pointerId);
});

$(sidebarResizeHandle).on("pointermove", function(event) {
    if (!isResizing) return;

    const newWidth = Math.max(240, Math.min(520, event.clientX));

    $("#sidebar").css("width", `${newWidth}px`);

    $(sidebarResizeHandle).attr("aria-valuenow", Math.round(newWidth));
});

$(sidebarResizeHandle).on("pointerup pointercancel", function() {
    if (!isResizing) return;

    isResizing = false;

    const currentWidth = $("#sidebar").outerWidth();

    localStorage.setItem("sidebarWidth", currentWidth);

});

$(sidebarResizeHandle).on("keydown", function(event) {
    
    const currentWidth = $("#sidebar").outerWidth();

    if (event.key === "ArrowRight") {
        event.preventDefault();
        
        const newWidth = event.shiftKey ? 520: Math.min(520, currentWidth + 10);

        $("#sidebar").css("width", `${newWidth}px`);

         $(sidebarResizeHandle).attr("aria-valuenow", Math.round(newWidth));

        localStorage.setItem("sidebarWidth", newWidth);

    }

    if (event.key === "ArrowLeft") {
        event.preventDefault();

        const newWidth = event.shiftKey ? 240: Math.max(240, currentWidth - 10);

        $("#sidebar").css("width", `${newWidth}px`);

        $(sidebarResizeHandle).attr("aria-valuenow", Math.round(newWidth));

        localStorage.setItem("sidebarWidth", newWidth);
    }

});

// Shortcut to focus the sidebar resize handle

$(document).on("keydown", function(event) {
    
    if (event.altKey && event.shiftKey && event.code === "KeyL") {
        event.preventDefault();

        if ($(sidebarResizeHandle).is(":visible")) {
            sidebarResizeHandle.focus();
        }
    }
});

lucide.createIcons();