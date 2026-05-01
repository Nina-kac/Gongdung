"use client"
import { useState, useEffect } from 'react';
import Link from 'next/link';

const MENU_DATA = [
    { name: "กุ้งดอง S", price: 75, cost: 35, emoji: "🍤", color: "#FFF5F5" },
    { name: "กุ้งดอง M", price: 109, cost: 50, emoji: "🍤", color: "#FFF5F5" },
    { name: "กุ้งดอง L", price: 139, cost: 65, emoji: "🍤", color: "#FFF5F5" },
    { name: "กุ้งดอง XL", price: 169, cost: 80, emoji: "🍤", color: "#FFF5F5" },
    { name: "เพิ่มข้าว", price: 20, cost: 5, emoji: "🍚", color: "#E2F0CB" },
    { name: "เพิ่มสาหร่าย", price: 20, cost: 10, emoji: "🌿", color: "#E2F0CB" },
    { name: "เพิ่มไข่ดอง", price: 17, cost: 10, emoji: "🥚", color: "#E2F0CB" },
];

export default function GongDungFinal() {
    const [sales, setSales] = useState([]);
    const [cart, setCart] = useState([]);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [quote, setQuote] = useState("วันนี้กุ้งดุ้งพร้อมเสิร์ฟจ้า! ✨");
    const [editingItem, setEditingItem] = useState(null); 
    const [editList, setEditList] = useState([]); 

    const quotes = ["วันนี้ขายดีแน่นอนน๊าา~ ✨", "กุ้งดองตัวโตๆ รออยู่นะคะ! 🦐", "สู้ๆ นะคะเจ้าของร้านสุดสวย 💖", "ออเดอร์ปังๆ รวยๆ จ้า! 💰", "กุ้งสดใหม่ ดองใจทุกคน 🌈"];

    const loadData = async () => {
        try {
            const res = await fetch('/api/sales', { cache: 'no-store' });
            const data = await res.json();
            if (Array.isArray(data)) setSales(data);
        } catch (e) { console.error("Load Data Error"); }
    };

    useEffect(() => {
        loadData();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        const qTimer = setInterval(() => {
            setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
        }, 5000);
        return () => { clearInterval(timer); clearInterval(qTimer); };
    }, []);

    const addToCart = (menu) => {
        setCart(prev => {
            const exists = prev.find(i => i.name === menu.name);
            if (exists) return prev.map(i => i.name === menu.name ? { ...i, qty: i.qty + 1 } : i);
            return [...prev, { ...menu, qty: 1 }];
        });
    };

    const handleCheckout = async () => {
        if (cart.length === 0) return alert("เลือกเมนูก่อนค๊าา!");
        const name = cart.map(i => `${i.name} (x${i.qty})`).join(" + ");
        const price = cart.reduce((s, i) => s + (i.price * i.qty), 0);
        const cost = cart.reduce((s, i) => s + (i.cost * i.qty), 0);
        await fetch('/api/sales', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ item_name: name, price, cost }) });
        setCart([]); loadData(); 
    };

    const handleDelete = async (id) => {
        if (confirm("ลบรายการนี้ทิ้งจริงๆ หรอคะ? 🥺")) {
            await fetch('/api/sales', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
            loadData(); 
        }
    };

    const formatDateTime = (dateStr) => {
        if (!dateStr) return "--/--/-- --:--";
        const date = new Date(dateStr);
        return date.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: '2-digit' }) + " • " + date.toLocaleTimeString('th-TH');
    };

    const todayIncome = sales.filter(s => new Date(s.created_at).toDateString() === new Date().toDateString()).reduce((s, i) => s + Number(i.price), 0);

    return (
        <div style={kikuBg}>
            <div style={topBar}>
                <div>📅 {currentTime.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                <div style={{ color: '#FF8B94', fontWeight: 'bold' }}>⏰ {currentTime.toLocaleTimeString('th-TH')}</div>
            </div>

            <div style={headerSection}>
                <div style={mascotContainer}>
                    <div style={floatingMascot}>🦐</div>
                    <div style={speechBubble}>{quote}</div>
                </div>
                <h1 style={shopName}>กองดุ้ง • GONG DUNG</h1>
            </div>

            <div style={summaryRow}>
                <div style={summaryCard}>
                    <small style={{ color: '#888' }}>รายรับวันนี้</small>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF8B94' }}>{todayIncome.toLocaleString()} ฿</div>
                </div>
                <Link href="/dashboard" style={glamDashboardBtn}>📊 รายงานกราฟละเอียด (7วัน / 1เดือน)</Link>
            </div>

            <div style={mainLayout}>
                <div style={glassPanel}>
                    <h2 style={panelHeader}>เมนูอร่อย 🎀</h2>
                    <div style={menuGrid}>
                        {MENU_DATA.map((menu, i) => (
                            <button key={i} onClick={() => addToCart(menu)} style={{...menuBtn, background: menu.color}}>
                                <span style={{fontSize: '22px'}}>{menu.emoji}</span>
                                <small style={{fontWeight: 'bold'}}>{menu.name}</small>
                                <span style={{fontSize: '11px', color: '#ff8b94'}}>{menu.price}.-</span>
                            </button>
                        ))}
                    </div>

                    {/* --- ตะกร้าสินค้า (เพิ่มปุ่ม +/-) --- */}
                    <div style={kikuCart}>
                        <h3 style={{fontSize: '14px', color: '#ff8b94'}}>🛒 ตะกร้า:</h3>
                        {cart.map((item, i) => (
                            <div key={i} style={cartItem}>
                                <span style={{flex: 1}}>{item.name}</span>
                                <div style={qtyBox}>
                                    <button onClick={() => setCart(prev => prev.map(m => m.name === item.name ? {...m, qty: m.qty - 1} : m).filter(m => m.qty > 0))} style={miniBtn}>-</button>
                                    <span style={{minWidth: '20px', textAlign: 'center', fontWeight: 'bold'}}>{item.qty}</span>
                                    <button onClick={() => setCart(prev => prev.map(m => m.name === item.name ? {...m, qty: m.qty + 1} : m))} style={miniBtn}>+</button>
                                </div>
                                <b style={{width: '70px', textAlign: 'right'}}>{item.price * item.qty}.-</b>
                            </div>
                        ))}
                        <div style={checkoutRow}>
                            <b>รวม: {cart.reduce((s, i) => s + (i.price * i.qty), 0)}.-</b>
                            <button onClick={handleCheckout} style={glowBtn}>บันทึกออเดอร์</button>
                        </div>
                    </div>
                </div>

                <div style={glassPanel}>
                    <h2 style={panelHeader}>History 📓</h2>
                    <div style={historyScroll}>
                        {sales.map((s) => (
                            <div key={s.id} style={historyCard}>
                                <div style={{flex: 1}}>
                                    <div style={{fontWeight: '600', fontSize: '13px'}}>{s.item_name}</div>
                                    <small style={{color: '#ff8b94', fontWeight: 'bold'}}>{s.price}฿</small>
                                    <div style={{fontSize: '11px', color: '#bbb'}}>{formatDateTime(s.created_at)}</div>
                                </div>
                                <div style={{display: 'flex', gap: '5px'}}>
                                    {/* ปุ่มแก้ไข ✏️ */}
                                    <button onClick={() => {
                                        const items = MENU_DATA.map(m => {
                                            const regex = new RegExp(`${m.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\(x(\\d+)\\)`);
                                            const match = s.item_name.match(regex);
                                            return { ...m, qty: match ? parseInt(match[1]) : 0 };
                                        });
                                        setEditList(items); setEditingItem(s);
                                    }} style={editBtn}>✏️</button>
                                    <button onClick={() => handleDelete(s.id)} style={delBtn}>🗑️</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Modal แก้ไข (UI Glam ตัวเดิม) */}
            {editingItem && (
                <div style={modalBg}>
                    <div style={modalContent}>
                        <h2 style={{color: '#FF8B94'}}>แก้ไขรายการ 🎀</h2>
                        <div style={editScroll}>
                            {editList.map((item, i) => (
                                <div key={i} style={editRow}>
                                    <span style={{flex: 1, textAlign: 'left'}}>{item.name}</span>
                                    <div style={qtyBox}>
                                        <button onClick={() => setEditList(prev => prev.map(m => m.name === item.name ? {...m, qty: Math.max(0, m.qty - 1)} : m))} style={miniBtn}>-</button>
                                        <span>{item.qty}</span>
                                        <button onClick={() => setEditList(prev => prev.map(m => m.name === item.name ? {...m, qty: m.qty + 1} : m))} style={miniBtn}>+</button>
                                    </div>
                                    <small>{item.price * item.qty}.-</small>
                                </div>
                            ))}
                        </div>
                        <div style={{display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'center'}}>
                            <button onClick={async () => {
                                const filtered = editList.filter(i => i.qty > 0);
                                const name = filtered.map(i => `${i.name} (x${i.qty})`).join(" + ");
                                const price = filtered.reduce((s, i) => s + (i.price * i.qty), 0);
                                const cost = filtered.reduce((s, i) => s + (i.cost * i.qty), 0);
                                await fetch('/api/sales', { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ id: editingItem.id, item_name: name, price, cost }) });
                                setEditingItem(null); loadData();
                            }} style={glowBtn}>บันทึก ✨</button>
                            <button onClick={() => setEditingItem(null)} style={{...glowBtn, background: '#ccc'}}>ปิด</button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx global>{`
                @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-15px); } }
            `}</style>
        </div>
    );
}

// --- Styles (Glam & Sophisticated เหมือนเดิมเป๊ะ) ---
const kikuBg = { background: '#e9e0d0', minHeight: '100vh', padding: '20px 40px', fontFamily: "'Kanit', sans-serif" };
const topBar = { display: 'flex', justifyContent: 'space-between', marginBottom: '20px', background: 'rgba(255,255,255,0.5)', padding: '10px 20px', borderRadius: '15px' };
const headerSection = { textAlign: 'center', marginBottom: '20px' };
const mascotContainer = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px' };
const floatingMascot = { fontSize: '60px', animation: 'float 3s ease-in-out infinite' };
const speechBubble = { background: 'white', padding: '10px 20px', borderRadius: '20px', fontSize: '13px', border: '2px solid #FFEDEE', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' };
const shopName = { textAlign: 'center', color: '#FF8B94', fontSize: '42px', fontWeight: 'bold' };
const summaryRow = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const summaryCard = { background: 'rgba(255,255,255,0.7)', padding: '10px 25px', borderRadius: '25px', border: '1px solid #fff' };
const glamDashboardBtn = { background: '#FFF', color: '#FF8B94', padding: '10px 20px', borderRadius: '15px', textDecoration: 'none', fontWeight: 'bold', border: '2px solid #FFEDEE', fontSize: '14px' };
const mainLayout = { display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '25px' };
const glassPanel = { background: 'rgba(255,255,255,0.8)', borderRadius: '40px', padding: '25px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' };
const panelHeader = { color: '#FFB7B2', fontSize: '22px', textAlign: 'center', marginBottom: '20px' };
const menuGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '10px' };
const menuBtn = { border: 'none', borderRadius: '20px', padding: '10px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' };
const kikuCart = { marginTop: '20px', background: '#FFF', padding: '15px', borderRadius: '25px', border: '2px dashed #FFD1D1' };
const cartItem = { display: 'flex', alignItems: 'center', fontSize: '13px', padding: '8px 0', borderBottom: '1px solid #fff0f0' };
const checkoutRow = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' };
const glowBtn = { background: 'linear-gradient(45deg, #FF8B94, #FFB7B2)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '50px', cursor: 'pointer', fontWeight: 'bold' };
const historyScroll = { maxHeight: '450px', overflowY: 'auto' };
const historyCard = { display: 'flex', alignItems: 'center', background: '#FFF', padding: '15px', borderRadius: '25px', marginBottom: '10px' };
const editBtn = { border: 'none', background: '#B2CEFE', color: 'white', padding: '6px 12px', borderRadius: '10px', cursor: 'pointer' };
const delBtn = { border: 'none', background: '#FFB7B2', color: 'white', padding: '6px 12px', borderRadius: '10px', cursor: 'pointer' };
const modalBg = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 };
const modalContent = { background: 'white', padding: '30px', borderRadius: '40px', width: '480px', textAlign: 'center' };
const editScroll = { maxHeight: '250px', overflowY: 'auto', padding: '10px' };
const editRow = { display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #fafafa' };
const qtyBox = { display: 'flex', alignItems: 'center', gap: '5px', margin: '0 10px' };
const miniBtn = { width: '22px', height: '22px', borderRadius: '50%', border: 'none', background: '#FF8B94', color: '#fff', cursor: 'pointer' };