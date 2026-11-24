// Test for alle retter 200
// Test for navn 200 navn eksisterer, 404 navn eksisterer ikke.
// Test for 200 kategori eksisterer, 404 kategori eksisterer ikke.
// Test for 200 for lande kategori, 404 kategori eksisterer ikke.
// Test for 200 retter med ingredienser eksisterer, 204 ingen retter passer ingredienser.
import {test, expect } from 'vitest';
import request from 'supertest';
import {app} from '../holdbar/app.js';

test('GET /api/meals returns all meals', async () => {
    const response = await request(app)
        .get('/api/meals');
    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
});

test('GET /api/meals/:name returns all dish containing letters or the name', async () => {
   const response = await request(app)
       .get("/api/meals/flan");

   expect(response.status).toBe(200);
   expect(response.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ mealName: "Flan" })])
    );
});

test('GET /api/meals/:name should return dish not found', async () => {
   const response = await request(app)
       .get('/api/meals/thismealdoesnotexitsandifitdoesdeleteit');
   expect(response.status).toBe(404);
});

test('GET /api/meals/category/:category should return dishes in category', async () => {
    const response = await request(app)
        .get('/api/meals/category/Dessert');

    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body.every((meal) => meal.mealCategory === 'Dessert')).toBe(true);
    response.body.forEach((meal) => {
        expect(meal.mealCategory).toBe('Dessert');
    });
});

test('GET /api/meals/category/:category should return 404 when category is not found', async () => {
    const response = await request(app)
        .get('/api/meals/category/notacategory');

    expect(response.status).toBe(404);
});

test('Get /api/meals/details/:id returns a meals details based in its id', async () => {
    const response = await request(app)
        .get('/api/meals/details/52772');
        expect(response.status).toBe(200);
        expect(response.body[0].mealId).toBe('52772');
        expect(response.body[0].mealName).toBe("Teriyaki Chicken Casserole");
        expect(response.body[0].mealCategory).toBe("Chicken");
        expect(response.body[0].mealCountry).toBe("Japanese");
});

test('Get /api/meals/details/:id returns 404 when meal is not found', async () => {
   const response = await request(app)
       .get('/api/meals/details/999999999999999999999999');
    expect(response.status).toBe(404);
});

test('GET /api/meals/details/:id returns 400 when id is not a number', async () => {
    const response = await request(app)
        .get('/api/meals/details/invalid-id');
    expect(response.status).toBe(400);
});
