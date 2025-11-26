import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { getExifData, formatBytes, formatDate } from '../utils/fileHelpers';
import L from 'leaflet';

// Fix Leaflet marker icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const InfoPanel = ({ file, onClose }) => {
    const [exif, setExif] = useState(null);
    const [gps, setGps] = useState(null);

    useEffect(() => {
        if (file) {
            // Check for mocked data first (for Demo files)
            if (file.exif || file.gps) {
                setExif(file.exif || null);
                setGps(file.gps || null);
                return;
            }

            // Otherwise try to parse from file blob
            getExifData(file.file).then((data) => {
                setExif(data);
                if (data && data.GPSLatitude && data.GPSLongitude) {
                    const lat = convertDMSToDD(data.GPSLatitude, data.GPSLatitudeRef);
                    const lng = convertDMSToDD(data.GPSLongitude, data.GPSLongitudeRef);
                    if (!isNaN(lat) && !isNaN(lng)) {
                        setGps([lat, lng]);
                    } else {
                        setGps(null);
                    }
                } else {
                    setGps(null);
                }
            });
        }
    }, [file]);

    const convertDMSToDD = (dms, ref) => {
        if (!dms || dms.length < 3) return NaN;
        let dd = dms[0] + dms[1] / 60 + dms[2] / (60 * 60);
        if (ref === 'S' || ref === 'W') {
            dd = dd * -1;
        }
        return dd;
    };

    if (!file) return null;

    return (
        <div className="h-full w-80 bg-[var(--bg-secondary)] shadow-xl overflow-y-auto p-4 z-50 transition-transform">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">File Info</h3>
                <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">✕</button>
            </div>

            <div className="space-y-4">
                {/* Basic Info */}
                <section>
                    <h4 className="text-sm font-semibold text-[var(--accent-color)] mb-2">Basic Info</h4>
                    <div className="text-sm space-y-1">
                        <p><span className="text-[var(--text-secondary)]">Name:</span> {file.name}</p>
                        <p><span className="text-[var(--text-secondary)]">Size:</span> {formatBytes(file.size)}</p>
                        <p><span className="text-[var(--text-secondary)]">Type:</span> {file.type}</p>
                        <p><span className="text-[var(--text-secondary)]">Date:</span> {formatDate(file.lastModified)}</p>
                    </div>
                </section>

                {/* EXIF Info */}
                {exif && (
                    <section>
                        <h4 className="text-sm font-semibold text-[var(--accent-color)] mb-2">Camera Data</h4>
                        <div className="text-sm space-y-1">
                            <p><span className="text-[var(--text-secondary)]">Make:</span> {exif.Make || 'N/A'}</p>
                            <p><span className="text-[var(--text-secondary)]">Model:</span> {exif.Model || 'N/A'}</p>
                            <p><span className="text-[var(--text-secondary)]">Lens:</span> {exif.LensModel || 'N/A'}</p>
                            <p><span className="text-[var(--text-secondary)]">Aperture:</span> {exif.FNumber ? `f/${exif.FNumber}` : 'N/A'}</p>
                            <p><span className="text-[var(--text-secondary)]">Shutter:</span> {exif.ExposureTime ? `1/${Math.round(1 / exif.ExposureTime)}s` : 'N/A'}</p>
                            <p><span className="text-[var(--text-secondary)]">ISO:</span> {exif.ISOSpeedRatings || 'N/A'}</p>
                            <p><span className="text-[var(--text-secondary)]">Focal Length:</span> {exif.FocalLength ? `${exif.FocalLength}mm` : 'N/A'}</p>
                        </div>
                    </section>
                )}

                {/* Map */}
                {gps ? (
                    <section className="h-48 w-full rounded overflow-hidden border border-[var(--border-color)]">
                        <MapContainer center={gps} zoom={13} style={{ height: '100%', width: '100%' }}>
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; OpenStreetMap contributors'
                            />
                            <Marker position={gps}>
                                <Popup>
                                    Location
                                </Popup>
                            </Marker>
                        </MapContainer>
                    </section>
                ) : (
                    <section>
                        <p className="text-xs text-[var(--text-secondary)] italic">No GPS data found.</p>
                    </section>
                )}
            </div>
        </div>
    );
};

export default InfoPanel;
