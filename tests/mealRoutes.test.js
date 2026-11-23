// Test for alle retter 200
// Test for navn 200 navn eksitere, 404 navn eksitere ikke.
// Test for 200 katogori eksitere, 404 katogori eksitere ikke.
// Test for 200 for lande katogori, 404 katogori eksitere ikke.
// Test for 200 retter med ingridence eksitere, 204 ingen retter passer ingadiencer.
import {test, expect } from 'vitest';
import request from 'supertest';
import {app} from '../holdbar/app.js';

test('GET /api/meals returns all meals', async () => {
    const response = await request(app)
        .get('/api/meals');
    expect(response.status).toBe(200);
});

test('GET /api/meals/:name returns all dish containing letters or the name', async () => {
   const response = await request(app)
       .get("/api/meals/flan");

   expect(response.status).toBe(200);
});

test('GET /api/meals/:name should return dish not found', async () => {
   const response = await request(app)
       .get('/api/meals/thismealdoesnotexitsandifitdoesdeleteit');
   expect(response.status).toBe(404)
});

test('GET /api/meals/category/:category should return dishes in category', async () => {
    const response = await request(app)
        .get('/api/meals/category/Dessert');

    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body.every((meal) => meal.mealCategory === 'Dessert')).toBe(true);
});

test('GET /api/meals/category/:category should return 404 when category is not found', async () => {
    const response = await request(app)
        .get('/api/meals/category/notacategory');

    expect(response.status).toBe(404);
});