const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// PHQ-9 Questions and scoring
const phq9Questions = [
    {
        id: 1,
        question: "Little interest or pleasure in doing things",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 2,
        question: "Feeling down, depressed, or hopeless",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 3,
        question: "Trouble falling or staying asleep, or sleeping too much",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 4,
        question: "Feeling tired or having little energy",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 5,
        question: "Poor appetite or overeating",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 6,
        question: "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 7,
        question: "Trouble concentrating on things, such as reading the newspaper or watching television",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 8,
        question: "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving a lot more than usual",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 9,
        question: "Thoughts that you would be better off dead, or of hurting yourself in some way",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    }
];

// GAD-7 Questions and scoring
const gad7Questions = [
    {
        id: 1,
        question: "Feeling nervous, anxious, or on edge",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 2,
        question: "Not being able to stop or control worrying",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 3,
        question: "Worrying too much about different things",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 4,
        question: "Trouble relaxing",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 5,
        question: "Being so restless that it is hard to sit still",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 6,
        question: "Becoming easily annoyed or irritable",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    },
    {
        id: 7,
        question: "Feeling afraid as if something awful might happen",
        options: [
            { value: 0, text: "Not at all" },
            { value: 1, text: "Several days" },
            { value: 2, text: "More than half the days" },
            { value: 3, text: "Nearly every day" }
        ]
    }
];

// Helper functions for scoring and interpretation
function interpretPhq9Score(score) {
    if (score >= 0 && score <= 4) {
        return { severity: "Minimal", description: "No depression or minimal symptoms" };
    } else if (score >= 5 && score <= 9) {
        return { severity: "Mild", description: "Mild depression symptoms" };
    } else if (score >= 10 && score <= 14) {
        return { severity: "Moderate", description: "Moderate depression symptoms" };
    } else if (score >= 15 && score <= 19) {
        return { severity: "Moderately Severe", description: "Moderately severe depression symptoms" };
    } else if (score >= 20 && score <= 27) {
        return { severity: "Severe", description: "Severe depression symptoms" };
    }
    return { severity: "Unknown", description: "Invalid score" };
}

function interpretGad7Score(score) {
    if (score >= 0 && score <= 4) {
        return { severity: "Minimal", description: "No anxiety or minimal symptoms" };
    } else if (score >= 5 && score <= 9) {
        return { severity: "Mild", description: "Mild anxiety symptoms" };
    } else if (score >= 10 && score <= 14) {
        return { severity: "Moderate", description: "Moderate anxiety symptoms" };
    } else if (score >= 15 && score <= 21) {
        return { severity: "Severe", description: "Severe anxiety symptoms" };
    }
    return { severity: "Unknown", description: "Invalid score" };
}

// API Routes

// Get PHQ-9 questions
app.get('/api/phq9', (req, res) => {
    res.json({
        test: 'PHQ-9',
        description: 'Patient Health Questionnaire-9',
        instructions: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
        questions: phq9Questions
    });
});

// Get GAD-7 questions
app.get('/api/gad7', (req, res) => {
    res.json({
        test: 'GAD-7',
        description: 'Generalized Anxiety Disorder-7',
        instructions: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
        questions: gad7Questions
    });
});

// Submit PHQ-9 answers and get score
app.post('/api/phq9/submit', (req, res) => {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
        return res.status(400).json({
            error: 'Invalid answers. Expected array of answers.'
        });
    }

    // Handle partial submissions - filter out null/undefined answers
    const validAnswers = answers.filter(answer => answer !== null && answer !== undefined);

    if (validAnswers.length === 0) {
        return res.status(400).json({
            error: 'No valid answers provided.'
        });
    }

    try {
        // Calculate score from valid answers only
        const score = validAnswers.reduce((sum, answer) => {
            const value = parseInt(answer);
            if (isNaN(value) || value < 0 || value > 3) {
                throw new Error('Invalid answer value');
            }
            return sum + value;
        }, 0);

        const interpretation = interpretPhq9Score(score);

        res.json({
            test: 'PHQ-9',
            score: score,
            maxScore: 27,
            interpretation: interpretation,
            timestamp: new Date().toISOString(),
            recommendations: getPhq9Recommendations(interpretation.severity),
            answeredQuestions: validAnswers.length,
            totalQuestions: phq9Questions.length,
            partial: validAnswers.length < phq9Questions.length
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Submit GAD-7 answers and get score
app.post('/api/gad7/submit', (req, res) => {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
        return res.status(400).json({
            error: 'Invalid answers. Expected array of answers.'
        });
    }

    // Handle partial submissions - filter out null/undefined answers
    const validAnswers = answers.filter(answer => answer !== null && answer !== undefined);

    if (validAnswers.length === 0) {
        return res.status(400).json({
            error: 'No valid answers provided.'
        });
    }

    try {
        // Calculate score from valid answers only
        const score = validAnswers.reduce((sum, answer) => {
            const value = parseInt(answer);
            if (isNaN(value) || value < 0 || value > 3) {
                throw new Error('Invalid answer value');
            }
            return sum + value;
        }, 0);

        const interpretation = interpretGad7Score(score);

        res.json({
            test: 'GAD-7',
            score: score,
            maxScore: 21,
            interpretation: interpretation,
            timestamp: new Date().toISOString(),
            recommendations: getGad7Recommendations(interpretation.severity),
            answeredQuestions: validAnswers.length,
            totalQuestions: gad7Questions.length,
            partial: validAnswers.length < gad7Questions.length
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get assessment progress
app.get('/api/progress', (req, res) => {
    // This would typically come from a database
    res.json({
        phq9Completed: false,
        gad7Completed: false,
        overallProgress: 0
    });
});

// Helper functions for recommendations
function getPhq9Recommendations(severity) {
    switch (severity) {
        case 'Minimal':
            return [
                'Continue with healthy lifestyle habits',
                'Regular exercise and good sleep hygiene',
                'Stay connected with supportive relationships'
            ];
        case 'Mild':
            return [
                'Consider lifestyle modifications',
                'Regular exercise and stress management',
                'Monitor symptoms and consider counseling if they persist'
            ];
        case 'Moderate':
            return [
                'Consider professional counseling or therapy',
                'Discuss with healthcare provider',
                'Implement stress reduction techniques'
            ];
        case 'Moderately Severe':
        case 'Severe':
            return [
                'Seek professional help immediately',
                'Contact healthcare provider or mental health professional',
                'Consider medication evaluation',
                'Crisis resources available if needed'
            ];
        default:
            return ['Consult with healthcare provider for guidance'];
    }
}

function getGad7Recommendations(severity) {
    switch (severity) {
        case 'Minimal':
            return [
                'Continue healthy stress management practices',
                'Regular relaxation and mindfulness',
                'Maintain work-life balance'
            ];
        case 'Mild':
            return [
                'Practice stress reduction techniques',
                'Consider relaxation exercises',
                'Monitor symptoms and seek help if they worsen'
            ];
        case 'Moderate':
            return [
                'Consider professional counseling',
                'Learn anxiety management techniques',
                'Discuss with healthcare provider'
            ];
        case 'Severe':
            return [
                'Seek professional help promptly',
                'Contact mental health professional',
                'Consider therapy and/or medication evaluation'
            ];
        default:
            return ['Consult with healthcare provider for guidance'];
    }
}

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
});
