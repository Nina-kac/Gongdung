import mysql from 'mysql2/promise';

const dbConfig = { host: 'localhost', user: 'root', password: '', database: 'shrimp_db' };

export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const range = searchParams.get('range') || '7days';
    let days = range === 'month' ? 30 : (range === 'today' ? 1 : 7);

    try {
        const connection = await mysql.createConnection(dbConfig);
        
        // SQL: ดึงข้อมูลแยกรายวัน พร้อมคำนวณกำไร
        const [rows] = await connection.execute(`
            SELECT 
                DATE(created_at) as date, 
                SUM(price) as income, 
                SUM(cost) as total_cost,
                SUM(price - cost) as profit
            FROM sales 
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
            GROUP BY DATE(created_at)
            ORDER BY date ASC
        `, [days]);
        
        await connection.end();
        return Response.json(rows);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}