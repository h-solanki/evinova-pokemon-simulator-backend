import express, { Request, Response } from 'express';
import path from 'path';
import { Pokemon } from './types/pokemon';
import pokedex from '../pokedex.json';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

const pokemons: Pokemon[] = pokedex.pokemon;

// API endpoint for battling
// Todo - seperate the logic for this endpoint to reduce function length and improve testability.
// One function for input validation and another for application logic.
app.post('/api/battle', (req: Request, res: Response) => {
    const { pokemon1, pokemon2 } = req.body;

    if (!pokemon1 || !pokemon2) {
        return res.status(400).json({ error: 'Please provide two pokemon names in the request body. e.g. { "pokemon1": "Pikachu", "pokemon2": "Charmander" }' });
    }

    const fighter1 = pokemons.find(p => p.name.toLowerCase() === (pokemon1 as string).toLowerCase());
    const fighter2 = pokemons.find(p => p.name.toLowerCase() === (pokemon2 as string).toLowerCase());
    let winner= null;
    let loser: Pokemon | null = null;
    let isDraw = false;

    if (!fighter1) {
        return res.status(404).json({ error: `Pokemon '${pokemon1}' not found.` });
    }

    if (!fighter2) {
        return res.status(404).json({ error: `Pokemon '${pokemon2}' not found.` });
    }

    // The pokemon with a type advantage always wins, for example Wartortle (water type) versus
    // Vulpix (fire type)
    let fighter1typeAdvantage = false;
    if(fighter1.type.includes('fire') && fighter2.type.includes('water')){
        fighter1typeAdvantage = true; // Fighter 1 is returned as the winner
        winner = fighter1;
    }
    else if(fighter1.type.includes('fire') && fighter2.type.includes('grass')){
        fighter1typeAdvantage = true; // Fighter 1 is returned as the winner
        winner = fighter1;
    }
    else{
        fighter1typeAdvantage = false; // Fighter 2 is returned as the winner
        winner = fighter2;
    }

    const message = isDraw ? `It's a draw between ${fighter1.name} and ${fighter2.name}!` : `${winner?.name} wins against ${winner?.name}!`;

    res.json({ message, winner, loser, draw: isDraw });
});

app.listen(PORT, () => {
    console.log(`Pokemon Battle API is running on http://localhost:${PORT}`);
});