import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Icon } from 'leaflet';

// Fix for default marker icon in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = new Icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

interface Location {
    id: string;
    name: string;
    lat: number;
    lng: number;
    description?: string;
}

interface MapComponentProps {
    locations: Location[];
    center?: [number, number];
    zoom?: number;
    className?: string;
}

const MapComponent = ({
    locations,
    center,
    zoom = 3,
  className = "h-[400px] w-full max-w-full rounded-xl overflow-hidden shadow-lg border border-border"
}: MapComponentProps) => {

    const mapCenter: [number, number] = center || (locations.length > 0
        ? [locations[0].lat, locations[0].lng]
        : [48.8566, 2.3522]);

    return (
        <div className={className}>
            <MapContainer
                center={mapCenter}
                zoom={zoom}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {locations.map((loc) => (
                    <Marker
                        key={loc.id}
                        position={[loc.lat, loc.lng]}
                        icon={DefaultIcon}
                    >
                        <Popup>
                            <div className="p-2">
                                <h3 className="font-bold text-sm">{loc.name}</h3>
                                {loc.description && <p className="text-xs text-secondary-foreground/60">{loc.description}</p>}
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};

export default MapComponent;
