import { Geometry } from 'geojson';
export declare class Permi {
    id: number;
    piece_joint: string;
    latitude: string;
    longitude: string;
    statut: string;
    id_utilisateur: number;
    surface: number;
    geom: Geometry;
    createdAt: Date;
}
