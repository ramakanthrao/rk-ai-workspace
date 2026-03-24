// app.mjs
import express from 'express';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';
import EndClientAdaptor from './EndClientAdaptor.mjs'; // Import the new adaptor

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 8000;
// No longer hardcode the URL, initialize the adaptor instead
const REGISTRY_URL = 'http://localhost:3000';
const clientAdaptor = new EndClientAdaptor(REGISTRY_URL);

// Configure EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files (CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/css')));

app.use(express.urlencoded({ extended: true })); 
app.use(express.json());

// Root route
app.get('/', (req, res) => {
    res.render('chat', { 
        messages: [{ type: 'agent', content: 'Hello! I use the Registry Server to find agents dynamically.' }],
        title: 'AI Agent Chat Demo (Dynamic Discovery)'
    });
});

// POST route: Handles user input, uses adaptor to find agent URL, then makes call
app.post('/send', async (req, res) => {
    const userInput = req.body.userInput;
    const currentMessages = JSON.parse(decodeURIComponent(req.body.messages || '[]'));

    if (userInput.trim() === '') { return res.redirect('/'); }

    currentMessages.push({ type: 'user', content: userInput });
    currentMessages.push({ type: 'agent', content: 'Discovering agent via registry...' });
    
    let finalResult = 'Error during processing.';

    try {
        // *** DYNAMIC DISCOVERY STEP ***
        const aggregatorBaseUrl = await clientAdaptor.discoverOneAgent('DATA-AGGREGATOR');

        if (!aggregatorBaseUrl) {
            throw new Error('No DATA-AGGREGATOR service found in the registry.');
        }

        const AGGREGATOR_API_URL = `${aggregatorBaseUrl}/trigger-analysis`;
        
        // Call the discovered Data Aggregator Agent API
        const apiResponse = await axios.post(AGGREGATOR_API_URL, { text: userInput });
        finalResult = apiResponse.data.finalAggregatedResult;
        
        currentMessages.pop(); // Remove "processing..."
        currentMessages.push({ type: 'agent', content: `Result: "${finalResult}"` });

    } catch (error) {
        console.error('Error in communication chain:', error.message);
        currentMessages.pop();
        currentMessages.push({ type: 'agent', content: `ERROR: ${error.message}` });
    }

    res.render('chat', { 
        messages: currentMessages, 
        title: 'AI Agent Chat Demo' 
    });
});

app.listen(PORT, () => {
    console.log(`Chat UI App running on http://localhost:${PORT}`);
});
