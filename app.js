
const API_URL = "http://localhost:8080/api/queue";

let queue = [];
let myToken = null;
const averageTime = 2;

// READ API RESPONSE SAFELY
async function readResponse(response) {
    const text = await response.text();

    try {
        return text ? JSON.parse(text) : {};
    } catch {
        return { message: text || "Something went wrong" };
    }
}

// JOIN QUEUE
async function joinQueue() {
    const name = document.getElementById("studentName").value.trim();

    if (name === "") {
        alert("Please enter your name");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/join`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: name })
        });

        const student = await readResponse(response);

        if (!response.ok) {
            alert(student.message || "Unable to join queue");
            return;
        }

        myToken = student.token;

        document.getElementById("studentName").value = "";

        await updateDisplay();

        alert(
            "Successfully joined the queue!\nYour token is: " + myToken
        );

    } catch (error) {
        alert("Backend connection failed. Please start Java backend.");
    }
}

// GET QUEUE FROM JAVA BACKEND
async function getQueue() {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error("Unable to fetch queue");
    }

    queue = await response.json();
}

// CALCULATE POSITION
function getPosition(token) {
    const waitingStudents = queue.filter(
        student => student.status === "WAITING"
    );

    const index = waitingStudents.findIndex(
        student => student.token === token
    );

    return index === -1 ? null : index + 1;
}

// CALCULATE WAITING TIME
function getWaitingTime(token) {
    const student = queue.find(s => s.token === token);

    if (!student || student.status !== "WAITING") {
        return 0;
    }

    const waitingStudents = queue.filter(
        s => s.status === "WAITING"
    );

    const position = waitingStudents.findIndex(
        s => s.token === token
    );

    if (position === -1) return 0;

    const currentServing = queue.some(
        s => s.status === "CALLED"
    );

    let waitingTime = position * averageTime;

    if (currentServing) {
        waitingTime += averageTime;
    }

    return waitingTime;
}

// CALL NEXT STUDENT
async function callNext() {
    try {
        const response = await fetch(`${API_URL}/call-next`, {
            method: "POST"
        });

        const result = await readResponse(response);

        if (!response.ok) {
            alert(result.message || "Unable to call next student");
            return;
        }

        await updateDisplay();

        alert("Next student called successfully!");

    } catch (error) {
        alert("Backend connection failed. Please check Java backend.");
    }
}

// MARK STUDENT AS SERVED
async function markServed() {
    try {
        const response = await fetch(`${API_URL}/serve`, {
            method: "POST"
        });

        const result = await readResponse(response);

        if (!response.ok) {
            alert(result.message || "Unable to mark student as served");
            return;
        }

        await updateDisplay();

        alert("Student marked as SERVED successfully!");

    } catch (error) {
        alert("Backend connection failed. Please check Java backend.");
    }
}

// CANCEL TOKEN
async function cancelToken(token) {

    const confirmCancel = confirm(
        "Are you sure you want to cancel token " + token + "?"
    );

    if (!confirmCancel) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${token}`, {
            method: "DELETE"
        });

        const result = await readResponse(response);

        if (!response.ok) {
            alert(result.message || "Unable to cancel token");
            return;
        }

        await updateDisplay();

        alert("Token " + token + " cancelled successfully!");

    } catch (error) {
        alert("Backend connection failed. Please check Java backend.");
    }
}

// UPDATE STUDENT DISPLAY
function updateStudent() {
    const student = queue.find(s => s.token === myToken);

    if (student) {
        document.getElementById("myToken").innerText = student.token;
        document.getElementById("myStatus").innerText = student.status;

        const position = getPosition(myToken);

        document.getElementById("myPosition").innerText =
            position === null ? "-" : position;

        document.getElementById("peopleAhead").innerText =
            position === null ? "-" : position - 1;

        document.getElementById("myWait").innerText =
            student.status === "WAITING"
                ? getWaitingTime(myToken) + " minutes"
                : student.status === "CALLED"
                    ? "Your turn!"
                    : "-";
    }

    const table = document.getElementById("studentQueue");
    table.innerHTML = "";

    queue.forEach(student => {
        const row = document.createElement("tr");

        [student.token, student.name, student.status].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}

// UPDATE ADMIN DISPLAY
function updateAdmin() {
    const currentStudent = queue.find(
        student => student.status === "CALLED"
    );

    document.getElementById("currentServing").innerText =
        currentStudent ? currentStudent.token : "-";

    document.getElementById("totalWaiting").innerText =
        queue.filter(s => s.status === "WAITING").length;

    document.getElementById("totalServed").innerText =
        queue.filter(s => s.status === "SERVED").length;

    const table = document.getElementById("adminQueue");
    table.innerHTML = "";

    queue.forEach(student => {
        const row = document.createElement("tr");

        const values = [
            student.token,
            student.name,
            student.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        if (student.status === "WAITING") {
            const button = document.createElement("button");
            button.textContent = "Cancel";
            button.className = "action-button";
            button.onclick = () => cancelToken(student.token);
            actionCell.appendChild(button);
        }

        row.appendChild(actionCell);
        table.appendChild(row);
    });
}

// REFRESH ALL DISPLAYS
async function updateDisplay() {
    try {
        await getQueue();
        updateStudent();
        updateAdmin();

    } catch (error) {
        console.error("Queue refresh failed:", error);
    }
}

// SWITCH DASHBOARDS
function showStudent() {
    document.getElementById("studentSection").style.display = "block";
    document.getElementById("adminSection").style.display = "none";
}

function showAdmin() {
    document.getElementById("studentSection").style.display = "none";
    document.getElementById("adminSection").style.display = "block";
}

// INITIAL LOAD
updateDisplay();

// AUTO REFRESH EVERY 5 SECONDS
setInterval(updateDisplay, 5000);
