"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { collection, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import imageCompression from 'browser-image-compression';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/context/AuthContext';
import { SEED_EVENTS, SEED_MENU, SEED_GALLERY } from '@/lib/data/seed-data';
import styles from './page.module.css';

type Tab = 'bookings' | 'reservations' | 'inquiries' | 'menu' | 'events' | 'gallery';

interface Booking { id: string; userName: string; userEmail: string; eventId: string; eventTitle: string; guests: number; totalAmount: number; status: string; createdAt: Timestamp; }
interface Reservation { id: string; name: string; email: string; phone: string; date: string; time: string; guests: number; occasion: string; notes: string; status: string; createdAt: Timestamp; }
interface Inquiry { id: string; name: string; email: string; subject: string; message: string; createdAt: Timestamp; }
interface MenuItem { id: string; name: string; category: string; price: number; description: string; image: string; isSpecial?: boolean; }
interface EventItem { id: string; title: string; date: string; price: number; image: string; description: string; status?: string; }
interface GalleryItem { id: string; src: string; alt: string; category: string; }

function formatDate(ts: Timestamp | undefined) {
  if (!ts?.toDate) return 'N/A';
  return ts.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function AdminDashboard() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [fetching, setFetching] = useState(true);

  // CRUD modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editData, setEditData] = useState<Record<string, string>>({});
  const [editId, setEditId] = useState('');
  const [uploading, setUploading] = useState(false);

  // Event drill-down state
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.push('/');
  }, [user, loading, isAdmin, router]);

  const fetchAll = useCallback(async () => {
    if (!user || !isAdmin || !db) return;
    setFetching(true);
    try {
      const safeFetch = async (col: string, useOrder = true) => {
        try {
          const ref = collection(db, col);
          const q2 = useOrder ? query(ref, orderBy('createdAt', 'desc')) : ref;
          const s = await getDocs(q2);
          return s.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch (e) {
          console.warn(`Failed to fetch ${col}:`, e);
          try {
            const s = await getDocs(collection(db, col));
            return s.docs.map(d => ({ id: d.id, ...d.data() }));
          } catch { return []; }
        }
      };

      const [b, r, i, m, e, g] = await Promise.all([
        safeFetch('bookings'),
        safeFetch('table_bookings'),
        safeFetch('inquiries'),
        safeFetch('menu', false),
        safeFetch('events', false),
        safeFetch('gallery', false),
      ]);
      setBookings(b as Booking[]);
      setReservations(r as Reservation[]);
      setInquiries(i as Inquiry[]);
      setMenuItems(m as MenuItem[]);
      setEvents(e as EventItem[]);
      setGallery(g as GalleryItem[]);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setFetching(false);
    }
  }, [user, isAdmin]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ─── Download helpers ───

  const downloadPDF = async (data: any[], columns: string[], headers: string[], title: string) => {
    const { jsPDF } = await import('jspdf');
    const autoTable = (await import('jspdf-autotable')).default;
    const d = new jsPDF({ orientation: 'landscape' });
    d.setFontSize(18);
    d.setTextColor(212, 168, 83);
    d.text(title, 14, 20);
    d.setFontSize(10);
    d.setTextColor(150);
    d.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 14, 28);
    autoTable(d, {
      startY: 34,
      head: [headers],
      body: data.map(row => columns.map(col => {
        const val = row[col];
        if (col === 'createdAt') return formatDate(val);
        if (col === 'totalAmount') return `₹${val}`;
        return String(val ?? '');
      })),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [212, 168, 83], textColor: [11, 14, 23] },
    });
    d.save(`${title.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const downloadExcel = async (data: any[], columns: string[], headers: string[], title: string) => {
    const XLSX = await import('xlsx');
    const rows = data.map(row => {
      const obj: Record<string, string> = {};
      columns.forEach((col, i) => {
        const val = row[col];
        if (col === 'createdAt') obj[headers[i]] = formatDate(val);
        else if (col === 'totalAmount') obj[headers[i]] = `₹${val}`;
        else obj[headers[i]] = String(val ?? '');
      });
      return obj;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    XLSX.writeFile(wb, `${title.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // ─── Booking columns / filtered data ───

  const bookingCols = ['createdAt', 'userName', 'userEmail', 'eventTitle', 'guests', 'totalAmount', 'status'];
  const bookingHeaders = ['Date', 'Customer', 'Email', 'Event', 'Guests', 'Amount', 'Status'];

  const filteredBookings = selectedEventId
    ? bookings.filter(b => b.eventId === selectedEventId)
    : bookings;

  const selectedEventTitle = selectedEventId
    ? (events.find(e => e.id === selectedEventId)?.title || bookings.find(b => b.eventId === selectedEventId)?.eventTitle || 'Event')
    : null;

  const reservationCols = ['createdAt', 'name', 'phone', 'email', 'date', 'time', 'guests', 'occasion', 'status'];
  const reservationHeaders = ['Created', 'Name', 'Phone', 'Email', 'Date', 'Time', 'Guests', 'Occasion', 'Status'];

  // ─── Image upload ───

  const handleUpload = async (file: File, folder: string): Promise<string> => {
    setUploading(true);
    let fileToUpload = file;
    
    try {
      const options = {
        maxSizeMB: 1, // Max file size in MB
        maxWidthOrHeight: 1920, // Max width/height 
        useWebWorker: true,
      };
      
      console.log(`Original file size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
      const compressedBlob = await imageCompression(file, options);
      console.log(`Compressed file size: ${(compressedBlob.size / 1024 / 1024).toFixed(2)} MB`);
      
      // Convert the compressed Blob back to a File to retain the name
      fileToUpload = new File([compressedBlob], file.name, {
        type: compressedBlob.type,
      });
    } catch (error) {
      console.warn('Image compression failed. Proceeding with original file.', error);
    }

    const fd = new FormData();
    fd.append('file', fileToUpload);
    fd.append('folder', folder);
    
    try {
      const r = await fetch('/api/upload', { method: 'POST', body: fd });
      if (!r.ok) {
        throw new Error(`Upload failed with status ${r.status}`);
      }
      const d = await r.json();
      setUploading(false);
      return d.url || '';
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload image. It might still be too large.');
      setUploading(false);
      return '';
    }
  };

  // ─── Auth token helper ───

  const getToken = async () => {
    const auth = getAuth();
    if (!auth.currentUser) return '';
    return auth.currentUser.getIdToken();
  };

  // ─── CRUD Save (via server API) ───

  const handleSave = async () => {
    const colMap: Record<string, string> = { menu: 'menu', events: 'events', gallery: 'gallery' };
    const col = colMap[tab];
    if (!col) return;
    try {
      const saveData: Record<string, any> = { ...editData };
      if (saveData.price) saveData.price = Number(saveData.price);
      if (saveData.isSpecial) saveData.isSpecial = saveData.isSpecial === 'true';
      
      const token = await getToken();

      if (modalMode === 'add') {
        await fetch('/api/admin/crud', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ collection: col, data: saveData }),
        });
      } else {
        await fetch('/api/admin/crud', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ collection: col, id: editId, data: saveData }),
        });
      }
      setModalOpen(false);
      setEditData({});
      fetchAll();
    } catch (err) {
      console.error('Save error:', err);
      alert('Failed to save. Please try again.');
    }
  };

  const handleDelete = async (col: string, id: string) => {
    if (!confirm('Are you sure you want to delete this?')) return;
    try {
      const token = await getToken();
      const res = await fetch('/api/admin/crud', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ collection: col, id }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(`Delete failed: ${err.error}`);
        return;
      }
      fetchAll();
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete. Please try again.');
    }
  };

  const openAdd = (defaults: Record<string, string>) => { setModalMode('add'); setEditData(defaults); setEditId(''); setModalOpen(true); };
  const openEdit = (id: string, data: Record<string, string>) => { setModalMode('edit'); setEditData(data); setEditId(id); setModalOpen(true); };

  // ─── Seed Data ───

  const seedFirestore = async () => {
    if (!confirm('This will add seed data (events, menu, gallery) to Firestore. Existing data won\'t be overwritten. Continue?')) return;
    setSeeding(true);
    try {
      const token = await getToken();
      const seedOne = async (col: string, data: any) => {
        await fetch('/api/admin/crud', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ collection: col, data }),
        });
      };
      for (const ev of SEED_EVENTS) await seedOne('events', ev);
      for (const mi of SEED_MENU) await seedOne('menu', mi);
      for (const gi of SEED_GALLERY) await seedOne('gallery', gi);
      alert('✅ Seed data added successfully!');
      fetchAll();
    } catch (err) {
      console.error('Seed error:', err);
      alert('Failed to seed data.');
    } finally {
      setSeeding(false);
    }
  };

  if (loading || !user || !isAdmin) return <div className={styles.loadScreen}>Verifying Admin Access...</div>;

  const TABS: { key: Tab; label: string; icon: string; count?: number }[] = [
    { key: 'bookings', label: 'Event Bookings', icon: '📅', count: bookings.length },
    { key: 'reservations', label: 'Table Reservations', icon: '🍽️', count: reservations.length },
    { key: 'inquiries', label: 'Inquiries', icon: '✉️', count: inquiries.length },
    { key: 'menu', label: 'Menu Items', icon: '📋', count: menuItems.length },
    { key: 'events', label: 'Events', icon: '🎉', count: events.length },
    { key: 'gallery', label: 'Gallery', icon: '🖼️', count: gallery.length },
  ];

  return (
    <div className={styles.page}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarBrand}>
          <span className={styles.brandIcon}>⚡</span>
          <span className={styles.brandText}>Culture Admin</span>
        </div>
        <nav className={styles.sidebarNav}>
          {TABS.map(t => (
            <button key={t.key} className={`${styles.sidebarBtn} ${tab === t.key ? styles.sidebarActive : ''}`} onClick={() => { setTab(t.key); setSelectedEventId(null); }}>
              <span>{t.icon} {t.label}</span>
              {t.count !== undefined && <span className={styles.badge}>{t.count}</span>}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <p className={styles.sidebarUser}>{user.displayName}</p>
          <p className={styles.sidebarEmail}>{user.email}</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.main}>
        <div className={styles.topBar}>
          <h1 className={styles.pageTitle}>
            {selectedEventTitle ? `📊 Bookings: ${selectedEventTitle}` : TABS.find(t => t.key === tab)?.label}
          </h1>
          <div className={styles.topActions}>
            {/* Seed data button */}
            {(tab === 'events' || tab === 'menu' || tab === 'gallery') && (
              <button className={styles.seedBtn} onClick={seedFirestore} disabled={seeding}>
                {seeding ? '⏳ Seeding...' : '🌱 Seed Data'}
              </button>
            )}

            {/* Download PDF/Excel for bookings */}
            {tab === 'bookings' && (
              <>
                {selectedEventId && (
                  <button className={styles.backBtn} onClick={() => setSelectedEventId(null)}>← All Events</button>
                )}
                <button className={styles.actionBtn} onClick={() => downloadPDF(filteredBookings, bookingCols, bookingHeaders, selectedEventTitle ? `Bookings - ${selectedEventTitle}` : 'Culture Rooftop - All Bookings')}>
                  📄 PDF
                </button>
                <button className={styles.actionBtn} onClick={() => downloadExcel(filteredBookings, bookingCols, bookingHeaders, selectedEventTitle ? `Bookings - ${selectedEventTitle}` : 'Culture Rooftop - All Bookings')}>
                  📊 Excel
                </button>
              </>
            )}

            {/* Download for reservations */}
            {tab === 'reservations' && (
              <>
                <button className={styles.actionBtn} onClick={() => downloadPDF(reservations, reservationCols, reservationHeaders, 'Culture Rooftop - Reservations')}>
                  📄 PDF
                </button>
                <button className={styles.actionBtn} onClick={() => downloadExcel(reservations, reservationCols, reservationHeaders, 'Culture Rooftop - Reservations')}>
                  📊 Excel
                </button>
              </>
            )}

            {/* Add new for CMS tabs */}
            {(tab === 'menu' || tab === 'events' || tab === 'gallery') && (
              <button className={styles.actionBtn} onClick={() => openAdd(
                tab === 'menu' ? { name: '', category: 'Starters', price: '', description: '', image: '' } :
                tab === 'events' ? { title: '', date: '', price: '', description: '', image: '', status: 'Available' } :
                { src: '', alt: '', category: 'Ambiance' }
              )}>
                + Add New
              </button>
            )}
          </div>
        </div>

        <div className={styles.content}>
          {fetching ? <p className={styles.loadText}>Loading data...</p> : (
            <>
              {/* ═══ EVENT BOOKINGS ═══ */}
              {tab === 'bookings' && !selectedEventId && (
                <>
                  {/* Event cards grid — click to drill down */}
                  <div className={styles.eventDrillGrid}>
                    {(() => {
                      // Get unique events from bookings
                      const eventMap = new Map<string, { title: string; count: number; revenue: number }>();
                      bookings.forEach(b => {
                        const existing = eventMap.get(b.eventId) || { title: b.eventTitle, count: 0, revenue: 0 };
                        existing.count++;
                        existing.revenue += b.totalAmount || 0;
                        eventMap.set(b.eventId, existing);
                      });

                      if (eventMap.size === 0) {
                        return <p className={styles.emptyText}>No event bookings yet.</p>;
                      }

                      return Array.from(eventMap.entries()).map(([eventId, data]) => (
                        <div key={eventId} className={styles.drillCard} onClick={() => setSelectedEventId(eventId)}>
                          <h3 className={styles.drillTitle}>{data.title}</h3>
                          <div className={styles.drillStats}>
                            <div className={styles.drillStat}>
                              <span className={styles.drillStatValue}>{data.count}</span>
                              <span className={styles.drillStatLabel}>Bookings</span>
                            </div>
                            <div className={styles.drillStat}>
                              <span className={styles.drillStatValue}>₹{data.revenue.toLocaleString('en-IN')}</span>
                              <span className={styles.drillStatLabel}>Revenue</span>
                            </div>
                          </div>
                          <span className={styles.drillArrow}>→ View Details</span>
                        </div>
                      ));
                    })()}
                  </div>
                </>
              )}

              {tab === 'bookings' && selectedEventId && (
                <div className={styles.tableWrap}><table className={styles.table}>
                  <thead><tr><th>Date</th><th>Customer</th><th>Email</th><th>Event</th><th>Guests</th><th>Amount</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredBookings.map(b => (<tr key={b.id}><td className={styles.nowrap}>{formatDate(b.createdAt)}</td><td>{b.userName}</td><td>{b.userEmail}</td><td>{b.eventTitle}</td><td>{b.guests}</td><td>₹{b.totalAmount}</td><td><span className={`${styles.statusBadge} ${styles[b.status] || ''}`}>{b.status}</span></td></tr>))}
                    {filteredBookings.length === 0 && <tr><td colSpan={7} className={styles.empty}>No bookings for this event yet.</td></tr>}
                  </tbody>
                </table></div>
              )}

              {/* ═══ TABLE RESERVATIONS ═══ */}
              {tab === 'reservations' && (
                <div className={styles.tableWrap}><table className={styles.table}>
                  <thead><tr><th>Created</th><th>Name</th><th>Phone</th><th>Email</th><th>Date</th><th>Time</th><th>Guests</th><th>Occasion</th><th>Status</th></tr></thead>
                  <tbody>
                    {reservations.map(r => (<tr key={r.id}><td className={styles.nowrap}>{formatDate(r.createdAt)}</td><td>{r.name}</td><td>{r.phone}</td><td>{r.email}</td><td>{r.date}</td><td>{r.time}</td><td>{r.guests}</td><td>{r.occasion}</td><td><span className={`${styles.statusBadge} ${styles[r.status] || ''}`}>{r.status}</span></td></tr>))}
                    {reservations.length === 0 && <tr><td colSpan={9} className={styles.empty}>No table reservations yet.</td></tr>}
                  </tbody>
                </table></div>
              )}

              {/* ═══ INQUIRIES ═══ */}
              {tab === 'inquiries' && (
                <div className={styles.tableWrap}><table className={styles.table}>
                  <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Subject</th><th>Message</th></tr></thead>
                  <tbody>
                    {inquiries.map(i => (<tr key={i.id}><td className={styles.nowrap}>{formatDate(i.createdAt)}</td><td>{i.name}</td><td>{i.email}</td><td>{i.subject}</td><td className={styles.msgCell}>{i.message}</td></tr>))}
                    {inquiries.length === 0 && <tr><td colSpan={5} className={styles.empty}>No inquiries yet.</td></tr>}
                  </tbody>
                </table></div>
              )}

              {/* ═══ MENU CRUD ═══ */}
              {tab === 'menu' && (
                <div className={styles.cardGrid}>
                  {menuItems.map(m => (
                    <div key={m.id} className={styles.crudCard}>
                      {m.image && <div className={styles.crudImage} style={{ backgroundImage: `url(${m.image})` }} />}
                      <div className={styles.crudBody}>
                        <h3>{m.name} {m.isSpecial && <span style={{ color: '#d4af37' }}>★</span>}</h3>
                        <p className={styles.crudMeta}>{m.category} · ₹{m.price}</p>
                        <p className={styles.crudDesc}>{m.description}</p>
                        <div className={styles.crudActions}>
                          <button className={styles.editBtn} onClick={() => openEdit(m.id, { name: m.name, category: m.category, price: String(m.price), description: m.description, image: m.image || '' })}>Edit</button>
                          <button className={styles.delBtn} onClick={() => handleDelete('menu', m.id)}>Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {menuItems.length === 0 && <p className={styles.emptyText}>No menu items. Click &quot;+ Add New&quot; or &quot;🌱 Seed Data&quot; to start.</p>}
                </div>
              )}

              {/* ═══ EVENTS CRUD ═══ */}
              {tab === 'events' && (
                <div className={styles.cardGrid}>
                  {events.map(e => (
                    <div key={e.id} className={styles.crudCard}>
                      {e.image && <div className={styles.crudImage} style={{ backgroundImage: `url(${e.image})` }} />}
                      <div className={styles.crudBody}>
                        <h3>{e.title}</h3>
                        <p className={styles.crudMeta}>{e.date} · ₹{e.price} {e.status && `· ${e.status}`}</p>
                        <p className={styles.crudDesc}>{e.description}</p>
                        <div className={styles.crudActions}>
                          <button className={styles.editBtn} onClick={() => openEdit(e.id, { title: e.title, date: e.date, price: String(e.price), description: e.description || '', image: e.image, status: e.status || 'Available' })}>Edit</button>
                          <button className={styles.delBtn} onClick={() => handleDelete('events', e.id)}>Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {events.length === 0 && <p className={styles.emptyText}>No events. Click &quot;+ Add New&quot; or &quot;🌱 Seed Data&quot; to start.</p>}
                </div>
              )}

              {/* ═══ GALLERY CRUD ═══ */}
              {tab === 'gallery' && (
                <div className={styles.galleryGrid}>
                  {gallery.map(g => (
                    <div key={g.id} className={styles.galleryCard}>
                      <div className={styles.galleryImg} style={{ backgroundImage: `url(${g.src})` }} />
                      <div className={styles.galleryOverlay}>
                        <p>{g.alt}</p>
                        <div className={styles.crudActions}>
                          <button className={styles.editBtn} onClick={() => openEdit(g.id, { src: g.src, alt: g.alt, category: g.category })}>Edit</button>
                          <button className={styles.delBtn} onClick={() => handleDelete('gallery', g.id)}>Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {gallery.length === 0 && <p className={styles.emptyText}>No gallery images. Click &quot;+ Add New&quot; or &quot;🌱 Seed Data&quot; to start.</p>}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* CRUD Modal */}
      {modalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setModalOpen(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>{modalMode === 'add' ? 'Add' : 'Edit'} {tab === 'menu' ? 'Menu Item' : tab === 'events' ? 'Event' : 'Gallery Image'}</h2>
            <div className={styles.modalForm}>
              {Object.keys(editData).map(key => (
                <div key={key} className={styles.modalField}>
                  <label className={styles.modalLabel}>{key.charAt(0).toUpperCase() + key.slice(1)}</label>
                  {key === 'image' || key === 'src' ? (
                    <div className={styles.uploadWrap}>
                      <input type="text" value={editData[key]} onChange={e => setEditData(p => ({ ...p, [key]: e.target.value }))} className={styles.modalInput} placeholder="Image URL or upload below" />
                      <label className={styles.uploadBtn}>
                        {uploading ? 'Uploading...' : 'Upload Image'}
                        <input type="file" accept="image/*" hidden onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) { const url = await handleUpload(f, `culture-rooftop/${tab}`); setEditData(p => ({ ...p, [key]: url })); }
                        }} />
                      </label>
                    </div>
                  ) : key === 'description' ? (
                    <textarea value={editData[key]} onChange={e => setEditData(p => ({ ...p, [key]: e.target.value }))} className={styles.modalTextarea} rows={3} />
                  ) : key === 'category' ? (
                    <select value={editData[key]} onChange={e => setEditData(p => ({ ...p, [key]: e.target.value }))} className={styles.modalSelect}>
                      {tab === 'menu' ? ['Starters','Mains','Desserts','Cocktails','Mocktails','Beer','Wine'].map(c => <option key={c}>{c}</option>) : ['Ambiance','Events','Food','Drinks','People'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  ) : key === 'status' ? (
                    <select value={editData[key]} onChange={e => setEditData(p => ({ ...p, [key]: e.target.value }))} className={styles.modalSelect}>
                      {['Available', 'Selling Fast', 'Waitlist', 'Sold Out'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  ) : (
                    <input type={key === 'price' ? 'number' : 'text'} value={editData[key]} onChange={e => setEditData(p => ({ ...p, [key]: e.target.value }))} className={styles.modalInput} />
                  )}
                </div>
              ))}
            </div>
            <div className={styles.modalActions}>
              <button className={styles.cancelBtn} onClick={() => setModalOpen(false)}>Cancel</button>
              <button className={styles.saveBtn} onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
