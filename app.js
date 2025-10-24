// =================================================================
// 1. GLOBAL VARIABLE (REQUIRED)
// =================================================================
let roster = [];

// =================================================================
// 2. REQUIRED NAMED AND ARROW FUNCTIONS
// =================================================================

/**
 * Arrow function requirement: defines a formatter.
 * Formats a member object into the required output string.
 * @param {object} m - The member object.
 * @param {number} i - The 0-based index (used to calculate the 1-based #).
 * @returns {string} The formatted member line.
 */
const formatMember = (m, i) => 
    `#${i + 1}: ${m.name} | ID:${m.id} | ${m.club} | ${m.day} @ ${m.time}`;


/**
 * 3. Named function: Computes L (last digit of ID) and F (first char of name, uppercase).
 * @returns {{L: number, F: string}} The computed seed values.
 */
function getSeed() {
    // CONSTRAINT: Use document.getElementById()
    const nameInput = document.getElementById("studentName").value.trim();
    const idInput = document.getElementById("studentId").value;
    
    // L: last digit of Student ID (0-9)
    let L = 0; 
    if (idInput.length === 8) { // Assuming HTML min/max ensures 8 digits
        L = Number(idInput) % 10;
    }
    
    // F: first character of Student Name, uppercase
    let F = '';
    if (nameInput.length > 0) {
        F = nameInput.charAt(0).toUpperCase();
    }
    
    return { L, F };
}

/**
 * 3. Named function: Day Permit Rule Check.
 * @param {string} day - The chosen meeting day (Mon-Fri).
 * @param {number} L - The last digit of the Student ID (0-9).
 * @returns {boolean} True if the day is permitted, false otherwise.
 */
function canAdd(day, L) {
    // Rule 1: Day Permit Rule
    if (L % 2 === 0) { // L is even
        const evenDays = ['Mon', 'Wed', 'Fri'];
        return evenDays.includes(day);
    } else { // L is odd
        const oddDays = ['Tue', 'Thu'];
        return oddDays.includes(day);
    }
}

/**
 * 3. Named function: Sort Roster based on Sort Mode Rule (Rule 2).
 * @param {string} mode - The sort mode ('Day-Time-Name' or 'Club-Id').
 */
function sortRoster(mode) {
    // 4. Array ops demonstration: sort()
    if (mode === 'Day-Time-Name') {
        // Vowel (AEIOU): sort by day, then time, then name.
        roster.sort((a, b) => {
            // Day order is critical for sorting Mon/Tue/Wed/etc.
            const dayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
            const dayDiff = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
            if (dayDiff !== 0) return dayDiff;

            // Time comparison (string comparison works for HH:MM format)
            if (a.time < b.time) return -1;
            if (a.time > b.time) return 1;

            // Name comparison
            if (a.name < b.name) return -1;
            if (a.name > b.name) return 1;
            return 0; // names are the same
        });
        document.getElementById("msg").textContent = "Roster sorted by: Day, Time, and Name.";
    } else {
        // Consonant: sort by club, then by Student ID.
        roster.sort((a, b) => {
            // Club comparison
            if (a.club < b.club) return -1;
            if (a.club > b.club) return 1;

            // Student ID comparison (number subtraction)
            return a.id - b.id;
        });
        document.getElementById("msg").textContent = "Roster sorted by: Club and Student ID.";
    }
    document.getElementById("msg").className = "ok";
}

/**
 * 3. Named function: Renders the roster and header into the #roster <p> element.
 */
function render() {
    // CONSTRAINT: Use document.getElementById()
    const rosterP = document.getElementById("roster");
    
    // 1. Compute Header Values
    const N = roster.length;
    
    // Get seed for header (uses current form values)
    const { L, F } = getSeed(); 
    
    // Determine SortMode
    const isVowel = ['A', 'E', 'I', 'O', 'U'].includes(F);
    const MODE = isVowel ? 'Day-Time-Name' : 'Club-Id';
    
    // Determine PermitDays
    const PERMITDAYS = L % 2 === 0 ? 'MWF' : 'TuTh';
    
    // Required Header Line (first line)
    const headerLine = `Count:${N} | SortMode: ${MODE} | Permit:${PERMITDAYS}`;

    // 2. Member Lines
    // Use the required formatter arrow function and join with <br>
    const memberLines = roster.map((m, i) => formatMember(m, i)).join('<br>');

    // Write the complete output (header + lines) to the single <p id="roster">
    rosterP.innerHTML = headerLine + '<br>' + memberLines;
    
    // Edge Case: Empty Roster
    if (N === 0) {
        document.getElementById("msg").textContent = "Roster is empty. Header still shown.";
    }
}


// =================================================================
// 3. CORE LOGIC FUNCTIONS
// =================================================================

/**
 * Clears all form inputs.
 */
function clearForm() {
    // CONSTRAINT: Use document.getElementById()
    document.getElementById("studentName").value = '';
    document.getElementById("studentId").value = '';
    document.getElementById("club").value = '';
    document.getElementById("day").value = '';
    document.getElementById("time").value = '';
    // Optional but good practice: Reset built-in validation states
    document.getElementById("enrollForm").reset();
}

/**
 * Gathers data, checks built-in validation, applies Seeded Rules, and checks for duplicates.
 * @returns {object|null} The member object if valid and permitted, or null.
 */
function createMember() {
    // Check if the form as a whole passes built-in HTML validation
    const form = document.getElementById("enrollForm");
    if (!form.checkValidity()) {
        // HTML validation failed (e.g., required field empty). 
        // Do nothing, the browser will display error messages.
        return null; 
    }

    // Gather valid input values (validity assumed by form.checkValidity())
    const name = document.getElementById("studentName").value.trim();
    const id = Number(document.getElementById("studentId").value);
    const club = document.getElementById("club").value;
    const day = document.getElementById("day").value;
    const time = document.getElementById("time").value;

    const newMember = { name, id, club, day, time };
    
    // Edge Case: Duplicates check
    // 5. Array ops demonstration: some()
    const isDuplicate = roster.some(member => member.id === newMember.id && member.club === newMember.club);
    if (isDuplicate) {
        document.getElementById("msg").className = "err";
        document.getElementById("msg").textContent = `Already enrolled: ID:${newMember.id} in ${newMember.club}.`;
        return null;
    }
    
    // Seeded Rule 1: Day Permit Rule Check
    const { L } = getSeed(); // Get L based on current ID
    if (!canAdd(day, L)) {
        // Rule failed - explain to the user and stop adding
        const permitDays = L % 2 === 0 ? 'Mon, Wed, Fri (MWF)' : 'Tue, Thu (TuTh)';
        document.getElementById("msg").className = "err";
        document.getElementById("msg").textContent = `Day Permit Rule failed (L=${L}). Must be enrolled on ${permitDays}.`;
        return null;
    }

    // Success
    return newMember;
}

/**
 * Handles adding a member using either push or unshift.
 * @param {string} method - 'push' or 'unshift'
 */
function handleAdd(method) {
    const newMember = createMember();
    
    if (newMember) {
        if (method === 'push') {
            roster.push(newMember); // 4. Array ops demonstration: push()
            document.getElementById("msg").textContent = `Member ${newMember.name} successfully added to the back!`;
        } else if (method === 'unshift') {
            roster.unshift(newMember); // 4. Array ops demonstration: unshift()
            document.getElementById("msg").textContent = `Member ${newMember.name} successfully added to the front!`;
        }
        document.getElementById("msg").className = "ok";
        clearForm(); // Clear inputs after successful addition
    }
    // Note: The roster is only visually updated when the user clicks 'Show Roster'.
}


// =================================================================
// 4. EVENT LISTENERS (Button Handlers)
// =================================================================

// Get all required elements once (using IDs as required)
const enrollForm = document.getElementById("enrollForm");
const undoBtn = document.getElementById("undoBtn");
const frontBtn = document.getElementById("frontBtn");
const removeFirstBtn = document.getElementById("removeFirstBtn");
const sortBtn = document.getElementById("sortBtn");
const showBtn = document.getElementById("showBtn");
const backBtn = document.getElementById("backBtn");


// Add Member Button (uses form 'submit' event)
enrollForm.addEventListener('submit', function(event) {
    event.preventDefault(); // Stop the default browser form submission/reload
    handleAdd('push');
});

// Undo Last Button
undoBtn.addEventListener('click', function() {
    if (roster.length > 0) {
        const removed = roster.pop(); // 4. Array ops demonstration: pop()
        document.getElementById("msg").className = "ok";
        document.getElementById("msg").textContent = `Removed last member: ${removed.name} (${removed.club}).`;
    } else {
        document.getElementById("msg").className = "err";
        document.getElementById("msg").textContent = "Roster is already empty (cannot undo).";
    }
});

// Add to Front Button
frontBtn.addEventListener('click', function() {
    handleAdd('unshift');
});

// Remove First Button
removeFirstBtn.addEventListener('click', function() {
    if (roster.length > 0) {
        const removed = roster.shift(); // 4. Array ops demonstration: shift()
        document.getElementById("msg").className = "ok";
        document.getElementById("msg").textContent = `Removed first member: ${removed.name} (${removed.club}).`;
    } else {
        document.getElementById("msg").className = "err";
        document.getElementById("msg").textContent = "Roster is already empty (cannot remove first).";
    }
});

// Sort Roster Button
sortBtn.addEventListener('click', function() {
    if (roster.length === 0) {
        document.getElementById("msg").className = "err";
        document.getElementById("msg").textContent = "Cannot sort an empty roster.";
        return;
    }
    
    // Seeded Rule 2: Sort Mode Rule is based on CURRENT form's Student Name
    const { F } = getSeed(); 
    const isVowel = ['A', 'E', 'I', 'O', 'U'].includes(F);
    const mode = isVowel ? 'Day-Time-Name' : 'Club-Id';

    sortRoster(mode); 
    render(); // Update the visual display after sorting
});

// Show Roster Button
showBtn.addEventListener('click', render);

// Back to Landing Button
backBtn.addEventListener('click', function() {
    // Navigates back to the landing page (index.html)
    window.location.href = "index.html"; 
});