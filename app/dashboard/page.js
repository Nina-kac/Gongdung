"use client"
import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import Link from 'next/link';

export default function SalesDashboard() {
    const [data, setData] = useState([]);
    const [range, setRange] = useState('7days');

    const fetchStats = async () => {
        const res = await fetch(`/api/stats?range=${range}`);
        const stats = await res.json();
        setData(stats.map(item => ({
            ...item,
            date: new Date(item.date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
        })));
    };

    useEffect(() => { fetchStats(); }, [range]);

    // ข้อมูลสำหรับกราฟวงกลมสรุปภาพรวม
    const totalIncome = data.reduce((s, i) => s + Number(i.income), 0);
    const totalCost = data.reduce((s, i) => s + Number(i.total_cost), 0);
    const pieData = [
        { name: 'รายรับ', value: totalIncome, color: '#FFB7B2' },
        { name: 'ต้นทุน', value: totalCost, color: '#B2CEFE' }
    ];

    return (
        <div style={dashboardBg}>
            <div style={header}>
                <Link href="/" style={backBtn}>← กลับไปหน้าขายของ</Link>
                <div style={tabGroup}>
                    <button onClick={() => setRange('today')} style={range === 'today' ? activeTab : tab}>วันนี้</button>
                    <button onClick={() => setRange('7days')} style={range === '7days' ? activeTab : tab}>7 วันล่าสุด</button>
                    <button onClick={() => setRange('month')} style={range === 'month' ? activeTab : tab}>1 เดือนล่าสุด</button>
                </div>
            </div>

            <div style={contentGrid}>
                {/* 1. กราฟวงกลมสรุปรายรับ-รายจ่าย */}
                <div style={chartCard}>
                    <h3 style={cardTitle}>สรุปสัดส่วนรายรับ (Donut Chart)</h3>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <ResponsiveContainer width="50%" height={220}>
                            <PieChart>
                                <Pie data={pieData} innerRadius={60} outerRadius={85} paddingAngle={5} dataKey="value">
                                    {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div style={{ flex: 1, fontSize: '15px' }}>
                            <div style={{ color: '#FFB7B2', marginBottom: '5px' }}>● รายรับ: {totalIncome.toLocaleString()} ฿</div>
                            <div style={{ color: '#B2CEFE', marginBottom: '10px' }}>● ต้นทุน: {totalCost.toLocaleString()} ฿</div>
                            <div style={{ borderTop: '1px solid #eee', paddingTop: '10px', fontWeight: 'bold', color: '#FF8B94' }}>
                                กำไรสุทธิ: {(totalIncome - totalCost).toLocaleString()} ฿
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. กราฟแท่งรายรับรายวัน */}
                <div style={chartCard}>
                    <h3 style={cardTitle}>สถิติรายรับแต่ละวัน (Bar Chart)</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="date" fontSize={11} axisLine={false} tickLine={false} />
                            <YAxis fontSize={11} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{fill: '#fcfcfc'}} />
                            <Bar dataKey="income" fill="#FFB7B2" radius={[10, 10, 0, 0]} barSize={25} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* 3. กราฟเส้นแนวโน้มกำไร */}
                <div style={{ ...chartCard, gridColumn: 'span 2' }}>
                    <h3 style={cardTitle}>แนวโน้มกำไรสุทธิสะสม (Trend Analysis)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#FFDAC1" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#FFDAC1" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="date" fontSize={12} stroke="#888" />
                            <YAxis fontSize={12} stroke="#888" />
                            <Tooltip />
                            <Area type="monotone" dataKey="profit" stroke="#FF8B94" strokeWidth={4} fill="url(#colorProfit)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}

// Styles (Glam & Sophisticated Style)
const dashboardBg = { background: '#fdf8f0', minHeight: '100vh', padding: '40px', fontFamily: "'Kanit', sans-serif" };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' };
const backBtn = { textDecoration: 'none', color: '#888', background: '#fff', padding: '12px 25px', borderRadius: '20px', boxShadow: '0 5px 20px rgba(0,0,0,0.05)', fontWeight: '500' };
const tabGroup = { display: 'flex', gap: '8px', background: '#eee', padding: '6px', borderRadius: '18px' };
const tab = { border: 'none', padding: '10px 22px', borderRadius: '14px', cursor: 'pointer', background: 'transparent', color: '#888', fontSize: '14px', transition: '0.3s' };
const activeTab = { ...tab, background: '#fff', color: '#FF8B94', fontWeight: 'bold', boxShadow: '0 5px 10px rgba(0,0,0,0.08)' };
const contentGrid = { display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '25px' };
const chartCard = { background: '#fff', padding: '30px', borderRadius: '45px', boxShadow: '0 15px 40px rgba(0,0,0,0.03)', border: '1px solid rgba(255,255,255,0.8)' };
const cardTitle = { fontSize: '17px', color: '#666', marginBottom: '20px', fontWeight: '500' };