//this code is all AI-generated.
const playerInput = document.getElementById("playerInput");
const submitButton = document.getElementById("submitButton");
const outputDiv = document.getElementById("output");

const audioUrl =
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
const taDaaAudio = new Audio(audioUrl);

submitButton.addEventListener("click", handleRequest);

function handleRequest() {
    const playerId = playerInput.value.trim();

    if (!playerId) {
        alert("Please enter a User Name or ID!");
        return;
    }
    fetchPlayerRuns(playerId);
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPlayerRuns(playerId) {
    const apiBase = "https://www.speedrun.com/api/v1";
    outputDiv.textContent = "Validating Player...";
    submitButton.disabled = true;

    try {
        const userUrl = `${apiBase}/users/${encodeURIComponent(playerId)}`;
        const userResponse = await fetch(userUrl);
        await sleep(1000);

        if (userResponse.status === 404) {
            outputDiv.textContent = "User Not Found";
            alert(`Error: Player "${playerId}" could not be found.`);
            return;
        }

        if (!userResponse.ok) {
            throw new Error(
                `API User Check failed with status: ${userResponse.status}`
            );
        }

        const userData = await userResponse.json();
        const userId = userData.data.id;

        outputDiv.textContent = `Found User: ${userData.data.names.international}`;

        outputDiv.textContent = "Fetching Runs (0)...";
        const totalRuns = await fetchAllRuns(apiBase, userId);

        if (totalRuns === 0) {
            outputDiv.textContent = "0";
            alert("This user has no verified runs.");
        } else {
            displayRuns(totalRuns);
        }
    } catch (error) {
        console.error("Error fetching player runs:", error);
        outputDiv.textContent = "ERROR";
        alert("An unexpected error occurred. Check the console for details.");
    } finally {
        submitButton.disabled = false;
    }
}

async function fetchAllRuns(apiBase, userId) {
    let totalRunCount = 0;
    let offset = 0;
    const maxRunsPerPage = 200;
    let keepFetching = true;

    while (keepFetching) {
        outputDiv.textContent = `${totalRunCount}...`;
        const runsUrl = `${apiBase}/runs?status=verified&user=${userId}&max=${maxRunsPerPage}&offset=${offset}`;

        const runsResponse = await fetch(runsUrl);
        await sleep(1000);

        if (!runsResponse.ok) {
            throw new Error(
                `API Runs Fetch failed with status: ${runsResponse.status}`
            );
        }

        const runsData = await runsResponse.json();
        const runs = runsData.data;

        totalRunCount += runs.filter((run) => run.players.length > 1).length;

        if (runs.length < maxRunsPerPage) {
            keepFetching = false;
        } else {
            offset += maxRunsPerPage;
        }
    }

    return totalRunCount;
}

function displayRuns(runCount) {
    outputDiv.textContent = runCount;
    taDaaAudio.play().catch((e) => console.error("Audio playback failed:", e));
    if (typeof confetti === "function") {
        confetti({
            particleCount: 150,
            spread: 90,
            origin: { y: 0.6 },
        });
    } else {
        console.warn(
            "Confetti library not loaded. Add the script tag to your HTML!"
        );
    }
}
