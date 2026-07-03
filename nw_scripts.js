
// ===============================
// STATE
// ===============================

let currentQuestion = 0;
let correct = 0;
let wrong = 0;
let answered = 0;

let examFinished = false;

const STORAGE_KEY = "exam_history";


// ===============================
// UTIL: SHUFFLE
// ===============================

function shuffle(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }
}


// ===============================
// PREPARE QUESTIONS
// ===============================

function prepareQuestions() {

    QUESTIONS.forEach(q => {

        let answers = q.variants.map((text, index) => {
            return {
                text,
                correct: index === q.answer
            };
        });

        shuffle(answers);

        q.variants = answers.map(a => a.text);
        q.answer = answers.findIndex(a => a.correct);
    });
}


// ===============================
// UI UPDATE
// ===============================

function updateSidebar() {

    $("#correctCount").text(correct);
    $("#wrongCount").text(wrong);
    $("#answeredCount").text(answered);
}


// ===============================
// RENDER QUESTION
// ===============================

function renderQuestion() {

    if (examFinished) return;

    if (currentQuestion >= QUESTIONS.length) {
        finishExam();
        return;
    }

    const q = QUESTIONS[currentQuestion];

    $("#questionNumber").text(
        `Question ${currentQuestion + 1} / ${QUESTIONS.length}`
    );

    $("#questionText").text(q.question);

    $("#answers").empty();

    q.variants.forEach((answer, index) => {

        const btn = $(`
            <button class="btn btn-outline-secondary w-100 text-start mb-3 answer">
                ${answer}
            </button>
        `);

        btn.on("click", function () {

            if (examFinished) return;

            $(".answer").prop("disabled", true);

            answered++;

            if (index === q.answer) {

                correct++;

                $(this)
                    .removeClass("btn-outline-secondary")
                    .addClass("btn-success");

            } else {

                wrong++;

                $(this)
                    .removeClass("btn-outline-secondary")
                    .addClass("btn-danger");

                $(".answer")
                    .eq(q.answer)
                    .removeClass("btn-outline-secondary")
                    .addClass("btn-success");
            }

            updateSidebar();

            setTimeout(() => {

                currentQuestion++;

                renderQuestion();

            }, 1500);

        });

        $("#answers").append(btn);
    });
}


// ===============================
// SAVE RESULT
// ===============================

function saveResult() {

    const history = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    const percent = Math.round((correct / QUESTIONS.length) * 100);

    const result = {
        date: new Date().toLocaleString(),
        correct,
        wrong,
        total: QUESTIONS.length,
        percent
    };

    history.push(result);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}


// ===============================
// FINISH EXAM
// ===============================

function finishExam() {

    if (examFinished) return;

    examFinished = true;

    saveResult();

    const percent = Math.round((correct / QUESTIONS.length) * 100);

    $("#questionCard").addClass("d-none");
    $("#resultCard").removeClass("d-none");

    $("#finalScore").text(`Score: ${correct} / ${QUESTIONS.length}`);
    $("#finalPercent").text(`Percent: ${percent}%`);
}


// ===============================
// FINISH BUTTON
// ===============================

$("#finishExamBtn").on("click", function () {

    if (examFinished) return;

    if (!confirm("Are you sure you want to finish the exam?")) return;

    finishExam();

});


// ===============================
// RESTART
// ===============================

$("#restartBtn").on("click", function () {

    currentQuestion = 0;
    correct = 0;
    wrong = 0;
    answered = 0;
    examFinished = false;

    shuffle(QUESTIONS);
    prepareQuestions();

    $("#resultCard").addClass("d-none");
    $("#questionCard").removeClass("d-none");

    updateSidebar();
    renderQuestion();
});


// ===============================
// INIT
// ===============================

$(function () {

    shuffle(QUESTIONS);
    prepareQuestions();

    updateSidebar();
    renderQuestion();
});