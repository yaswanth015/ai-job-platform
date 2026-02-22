/* =========================================================
   🔴 YOUR ORIGINAL CODE (UNCHANGED)
========================================================= */

function addJob() {
    fetch("http://127.0.0.1:5000/add-job", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            title: document.getElementById("title").value,
            location: document.getElementById("location").value,
            salary: document.getElementById("salary").value,
            contact: document.getElementById("contact").value
        })
    })
    .then(res => res.json())
    .then(data => alert(data.message));
}

fetch("http://127.0.0.1:5000/get-jobs")
.then(res => res.json())
.then(data => {
    let jobDiv = document.getElementById("jobs");
    if (!jobDiv) return;

    data.forEach(job => {
        jobDiv.innerHTML += `
            <div class="job">
                <h4>${job.title}</h4>
                <p>${job.location} | ${job.salary}</p>
                <p>Contact: ${job.contact}</p>
                <button>Apply</button>
            </div>
        `;
    });
});


/* =========================================================
   🟢 MCQ PROFESSIONAL TEST LOGIC
========================================================= */

if (typeof questionBank !== "undefined" && document.getElementById("question")) {

    const selectedSkill = localStorage.getItem("selectedSkill");
    const mcqQuestions = questionBank[selectedSkill];

    let currentQuestion = 0;
    let timeLeft = 600;
    let userAnswers = new Array(mcqQuestions.length).fill(null);
    let score = 0;

    /* 📺 YOUTUBE COURSES (FAIL ONLY) */
    const youtubeCourses = {
        Python: [
            { title: "Python Full Course – Telusko", link: "https://www.youtube.com/watch?v=_uQrJ0TkZlc" },
            { title: "Python for Beginners – Mosh", link: "https://www.youtube.com/watch?v=kqtD5dpn9C8" }
        ],
        C: [
            { title: "C Programming – Neso Academy", link: "https://www.youtube.com/watch?v=irqbmMNs2Bo" }
        ],
        SQL: [
            { title: "SQL Full Course – Simplilearn", link: "https://www.youtube.com/watch?v=HXV3zeQKqGY" }
        ],
        AI: [
            { title: "AI Full Course – Edureka", link: "https://www.youtube.com/watch?v=JMUxmLyrhSk" }
        ],
        ML: [
            { title: "Machine Learning – Andrew Ng", link: "https://www.youtube.com/watch?v=GwIo3gDZCVQ" }
        ]
    };

    startTimer();
    loadQuestion();

    function startTimer() {
        const timer = setInterval(() => {
            timeLeft--;
            let min = Math.floor(timeLeft / 60);
            let sec = timeLeft % 60;

            document.getElementById("timer").innerText =
                `Time Left: ${min}:${sec < 10 ? "0" : ""}${sec}`;

            if (timeLeft <= 0) {
                clearInterval(timer);
                submitTest();
            }
        }, 1000);
    }

    function loadQuestion() {
        const q = mcqQuestions[currentQuestion];
        document.getElementById("question").innerText = q.question;

        const optionsDiv = document.getElementById("options");
        optionsDiv.innerHTML = "";

        q.options.forEach((opt, index) => {
            const btn = document.createElement("button");
            btn.innerText = opt;
            btn.onclick = () => selectAnswer(index);

            if (userAnswers[currentQuestion] === index) {
                btn.style.background = "#4CAF50";
                btn.style.color = "white";
            }
            optionsDiv.appendChild(btn);
        });

        updateProgress();
        updateNavButtons();
    }

    function selectAnswer(selected) {
        userAnswers[currentQuestion] = selected;
        document.querySelectorAll("#options button").forEach((btn, i) => {
            btn.style.background = i === selected ? "#4CAF50" : "";
            btn.style.color = i === selected ? "white" : "";
        });
    }

    function updateProgress() {
        let percent = ((currentQuestion + 1) / mcqQuestions.length) * 100;
        document.getElementById("progress-bar").style.width = percent + "%";
    }

    function prevQuestion() {
        if (currentQuestion > 0) {
            currentQuestion--;
            loadQuestion();
        }
    }

    function nextQuestion() {
        if (userAnswers[currentQuestion] === null) {
            alert("Please select an answer");
            return;
        }
        if (currentQuestion < mcqQuestions.length - 1) {
            currentQuestion++;
            loadQuestion();
        } else {
            submitTest();
        }
    }

    function updateNavButtons() {
        const prevBtn = document.getElementById("prevBtn");
        const nextBtn = document.getElementById("nextBtn");
        if (!prevBtn || !nextBtn) return;

        prevBtn.disabled = currentQuestion === 0;
        nextBtn.innerText =
            currentQuestion === mcqQuestions.length - 1 ? "Submit" : "Next";
    }

    /* =========================================================
       ✅ FINAL submitTest (PASS / FAIL + MATCH SCORE + YOUTUBE)
    ========================================================= */

    function submitTest() {
        score = 0;
        userAnswers.forEach((ans, i) => {
            if (ans === mcqQuestions[i].correct) score++;
        });

        let total = mcqQuestions.length;
        let skillScore = (score / total) * 100;
        let passed = skillScore >= 60;

        /* ===== MATCH SCORE CALCULATION ===== */
        const atsScore = parseInt(localStorage.getItem("atsScore")) || 0;
        const matchScore = Math.round(
            (atsScore * 0.4) + (skillScore * 0.6)
        );

        /* Save match score in profile */
        const email = localStorage.getItem("loggedInEmail");
        if (email) {
            localStorage.setItem("matchScore_" + email, matchScore);
        }

        let html = `
            <div class="mcq-container">
                <h2>${selectedSkill} Skill Assessment</h2>
                <p>Score: ${score} / ${total}</p>
                <p>Skill Accuracy: ${skillScore.toFixed(2)}%</p>
                <p><strong>Match Score:</strong> ${matchScore}%</p>
                <h3>${passed ? "PASS ✅" : "FAIL ❌"}</h3>
        `;

        if (!passed && youtubeCourses[selectedSkill]) {
            html += `<hr><h4>Recommended YouTube Courses</h4><ul>`;
            youtubeCourses[selectedSkill].forEach(c => {
                html += `<li><a href="${c.link}" target="_blank">${c.title}</a></li>`;
            });
            html += `</ul>`;
        }

        html += `
            <button onclick="window.location.href='skills.html'">
                Back to Extracted Skills
            </button>
            </div>
        `;

        document.body.innerHTML = html;
    }
}

/* =========================================================
   🟣 ATS SCORE CHECK
========================================================= */

function checkATS() {
    const resumeInput = document.getElementById("resumeUpload");
    const atsMessage = document.getElementById("atsMessage");

    if (!resumeInput || resumeInput.files.length === 0) {
        atsMessage.innerHTML =
            "<span style='color:red;'>Please upload your resume.</span>";
        return;
    }

    const atsScore = Math.floor(Math.random() * 30) + 70;
    atsMessage.innerHTML =
        `<span style="color:green; font-weight:bold;">ATS Score: ${atsScore}%</span>`;

    /* Store ATS score for match calculation */
    localStorage.setItem("atsScore", atsScore);
    localStorage.setItem("resumeUploaded", "true");
}
