import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaEye,
  FaEyeSlash,
  FaTrashAlt,
  FaEdit,
  FaArrowUp,
  FaArrowDown,
  FaPlus,
  FaSave,
  FaTimes,
} from "react-icons/fa";
import { Modal } from "react-responsive-modal";
import "react-responsive-modal/styles.css";
import "./ReelsAdmin.css";

export default function ReelsAdmin() {
  const [videos, setVideos] = useState([]);
  const [form, setForm] = useState({ title: "", src: "", enabled: true });
  const [showConfirmModal, setShowConfirmModal] = useState({ visible: false, action: null });
  const [editableIndex, setEditableIndex] = useState(null);
  const [originalEditData, setOriginalEditData] = useState(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/reels");
      // Ordenar siempre por posición antes de setear el estado
      const sorted = [...res.data].sort((a, b) => a.position - b.position);
      setVideos(sorted);
    } catch (err) {
      console.error("Error al cargar los videos", err);
    }
  };

  const apiCall = async (method, url, data = null) => {
    try {
      await axios[method](url, data);
      await fetchVideos();
    } catch (err) {
      console.error("Error en la operación", err);
    }
  };

  const confirmAction = (action) => setShowConfirmModal({ visible: true, action });

  const executeConfirmedAction = () => {
    showConfirmModal.action?.();
    setShowConfirmModal({ visible: false, action: null });
  };

  const handleAdd = () => {
    if (!form.title || !form.src) return;
    const newPosition = videos.length ? Math.max(...videos.map(v => v.position)) + 1 : 1;
    
    confirmAction(() => {
      apiCall("post", "http://localhost:8000/api/reels", { ...form, position: newPosition });
      setForm({ title: "", src: "", enabled: true });
    });
  };

  const handleToggle = (video) => 
    confirmAction(() => apiCall("patch", `http://localhost:8000/api/reels/${video.id}`, { enabled: !video.enabled }));

  const handleDelete = (id) => 
    confirmAction(() => apiCall("delete", `http://localhost:8000/api/reels/${id}`));

  const handleMove = async (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= videos.length) return;

    const updatedVideos = [...videos];

    // Intercambiar elementos en el array
    [updatedVideos[index], updatedVideos[newIndex]] = [updatedVideos[newIndex], updatedVideos[index]];

    // Intercambiar las posiciones en BD
    const tempPosition = updatedVideos[index].position;
    updatedVideos[index].position = updatedVideos[newIndex].position;
    updatedVideos[newIndex].position = tempPosition;

    try {
      await Promise.all([
        axios.patch(`http://localhost:8000/api/reels/${updatedVideos[index].id}`, { position: updatedVideos[index].position }),
        axios.patch(`http://localhost:8000/api/reels/${updatedVideos[newIndex].id}`, { position: updatedVideos[newIndex].position })
      ]);

      await fetchVideos(); // Refrescar desde la BD
    } catch (err) {
      console.error("Error al actualizar posiciones", err);
    }
  };

  const updateVideoField = (index, field, value) => {
    const updated = [...videos];
    updated[index][field] = value;
    setVideos(updated);
  };

  const saveEdit = async (video) => {
    confirmAction(async () => {
      await apiCall("patch", `http://localhost:8000/api/reels/${video.id}`, { title: video.title, src: video.src });
      setEditableIndex(null);
      setOriginalEditData(null);
    });
  };

  const startEdit = (index) => {
    const video = videos[index];
    setOriginalEditData({ title: video.title, src: video.src });
    setEditableIndex(index);
  };

  const cancelEdit = () => {
    if (originalEditData && editableIndex !== null) {
      const updated = [...videos];
      updated[editableIndex].title = originalEditData.title;
      updated[editableIndex].src = originalEditData.src;
      setVideos(updated);
    }
    setEditableIndex(null);
    setOriginalEditData(null);
  };

  const VideoRow = ({ video, index }) => (
    <div className={`admin-row ${!video.enabled ? "disabled" : ""}`}>
      <div className="admin-index">#{video.position}</div>
      
      <div className="admin-title">
        {editableIndex === index ? (
          <>
            <input
              type="text"
              value={video.title}
              onChange={(e) => updateVideoField(index, "title", e.target.value)}
              className="edit-input"
              placeholder="Título"
            />
            <input
              type="text"
              value={video.src}
              onChange={(e) => updateVideoField(index, "src", e.target.value)}
              className="edit-input"
              placeholder="ID de YouTube"
            />
            <button className="save-btn" onClick={() => saveEdit(video)}>
              <FaSave /> Guardar
            </button>
            <button className="cancel-btn" onClick={cancelEdit}>
              <FaTimes /> Cancelar
            </button>
          </>
        ) : (
          <>
            <strong>{video.title}</strong>
            <div style={{ fontSize: "0.85rem", color: "#666" }}>ID: {video.src}</div>
          </>
        )}
      </div>

      <div className="admin-buttons">
        <button title="Subir" onClick={() => handleMove(index, -1)}><FaArrowUp /></button>
        <button title="Bajar" onClick={() => handleMove(index, 1)}><FaArrowDown /></button>
        <button title="Editar" onClick={() => confirmAction(() => startEdit(index))}><FaEdit /></button>
        <button title="Activar/desactivar" onClick={() => handleToggle(video)}>
          {video.enabled ? <FaEye /> : <FaEyeSlash />}
        </button>
        <button title="Eliminar" onClick={() => handleDelete(video.id)}><FaTrashAlt /></button>
      </div>
    </div>
  );

  return (
    <div className="admin-reels-wrapper">
      <h2>Administrar Reels UFPSO</h2>

      <div className="admin-form">
        <input
          type="text"
          placeholder="Título del video"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <input
          type="text"
          placeholder="ID de YouTube (ej: yXAoPGjsJ-s)"
          value={form.src}
          onChange={(e) => setForm({ ...form, src: e.target.value })}
        />
        <label>
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
          />
          Activo
        </label>
        <button onClick={handleAdd} className="add-btn">
          <FaPlus />
        </button>
      </div>

      <div className="admin-table">
        {videos.map((video, i) => (
          <VideoRow key={video.id} video={video} index={i} />
        ))}
      </div>

      <h3 style={{ marginTop: "3rem", textAlign: "center" }}>Vista previa para usuarios</h3>
      <div className="videos-grid">
        {videos
          .filter((v) => v.enabled)
          .sort((a, b) => a.position - b.position)
          .map((video) => (
            <div className="video-card" key={video.id}>
              <div style={{
                position: 'absolute',
                top: '5px',
                left: '5px',
                background: 'rgba(0,0,0,0.7)',
                color: 'white',
                padding: '2px 6px',
                borderRadius: '3px',
                fontSize: '12px',
                zIndex: 1
              }}>
                #{video.position}
              </div>
              <iframe
                width="100%"
                height="180"
                src={`https://www.youtube.com/embed/${video.src}`}
                title={video.title}
                style={{ border: 'none' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              <div className="video-title">{video.title}</div>
            </div>
          ))}
      </div>

      <Modal
        open={showConfirmModal.visible}
        onClose={() => setShowConfirmModal({ visible: false, action: null })}
        center
      >
        <h3>¿Estás seguro?</h3>
        <p>Confirma si deseas realizar esta acción.</p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <button className="modal-confirm" onClick={executeConfirmedAction}>Sí</button>
          <button className="modal-cancel" onClick={() => setShowConfirmModal({ visible: false, action: null })}>
            Cancelar
          </button>
        </div>
      </Modal>
    </div>
  );
}
