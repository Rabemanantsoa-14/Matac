import { DataSource } from 'typeorm';
export declare class BatimentService {
    private dataSource;
    constructor(dataSource: DataSource);
    getGeoJson(): Promise<any>;
    private etage;
    genererLotsAvecNumerotationFormatee(): Promise<{
        message: string;
        total: number;
        lots: {
            gid: number;
            lot: string;
        }[];
    }>;
    private formatNumero;
    private codeArrondissement;
    private titreCase;
}
