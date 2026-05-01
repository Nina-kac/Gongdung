import mysql from 'mysql2/promise';

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'shrimp_db'
};

export async function GET() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute('SELECT * FROM sales ORDER BY created_at DESC');
        await connection.end();
        return Response.json(rows);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        const { item_name, price, cost } = await req.json();
        const connection = await mysql.createConnection(dbConfig);
        await connection.execute('INSERT INTO sales (item_name, price, cost) VALUES (?, ?, ?)', [item_name, price, cost]);
        await connection.end();
        return Response.json({ message: 'Success' });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        const { id, item_name, price, cost } = await req.json();
        const connection = await mysql.createConnection(dbConfig);
        await connection.execute('UPDATE sales SET item_name = ?, price = ?, cost = ? WHERE id = ?', [item_name, price, cost, id]);
        await connection.end();
        return Response.json({ message: 'Updated' });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}

// 🔥 ฟังก์ชันลบรายการ (ห้ามหายอีก!)
export async function DELETE(req) {
    try {
        const { id } = await req.json();
        const connection = await mysql.createConnection(dbConfig);
        await connection.execute('DELETE FROM sales WHERE id = ?', [id]);
        await connection.end();
        return Response.json({ message: 'Deleted' });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}