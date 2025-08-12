"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BatimentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
let BatimentService = class BatimentService {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async getGeoJson() {
        const rows = await this.dataSource.query(`
      SELECT
        gid,
        osm_id,
        name_4,
        adm3_en,
        name,
        impot,
        ST_AsGeoJSON(geom) AS geom,
        lot
      FROM donne_batiment  
    `);
        const features = rows.map(row => ({
            type: 'Feature',
            geometry: JSON.parse(row.geom),
            properties: {
                id: row.gid,
                osm_id: row.osm_id,
                usage: row.name,
                etage: this.etage(row.name_4),
                impot: row.impot === 'oui' ? 'impôt réglé' : 'impôt non réglé',
                lot: row.lot
            },
        }));
        return {
            type: 'FeatureCollection',
            features: features,
        };
    }
    etage(name_4) {
        if (!name_4)
            return '1';
        return '1';
    }
    async genererLotsAvecNumerotationFormatee() {
        const compteurs = {};
        const counts = await this.dataSource.query(`
      SELECT name_4, COUNT(*) AS total
      FROM donne_batiment
      WHERE lot IS NOT NULL
      GROUP BY name_4
    `);
        for (const row of counts) {
            compteurs[row.name_4?.trim() || 'INCONNU'] = parseInt(row.total, 10);
        }
        const batiments = await this.dataSource.query(`
      SELECT gid, name_4, adm3_en, adm4_en
      FROM donne_batiment
      WHERE lot IS NULL
      ORDER BY name_4, gid
    `);
        const lots = [];
        for (const batiment of batiments) {
            const arrondissement = batiment.name_4?.trim() || 'INCONNU';
            if (!compteurs[arrondissement]) {
                compteurs[arrondissement] = 0;
            }
            compteurs[arrondissement]++;
            const numero = compteurs[arrondissement];
            const codeArr = this.codeArrondissement(arrondissement);
            const fokontany = this.titreCase(batiment.adm4_en || 'Fokontany');
            const lot = `Lot ${this.formatNumero(numero)}/${codeArr} ${fokontany}`;
            lots.push({ gid: batiment.gid, lot });
        }
        for (const l of lots) {
            await this.dataSource.query(`UPDATE donne_batiment SET lot = $1 WHERE gid = $2`, [l.lot, l.gid]);
        }
        return {
            message: 'Lots générés avec numéros formatés sur 5 chiffres',
            total: lots.length,
            lots,
        };
    }
    formatNumero(numero) {
        return numero.toString().padStart(5, '0');
    }
    codeArrondissement(name) {
        const map = {
            '1er Arrondissement': 'ARR01',
            '2eme Arrondissement': 'ARR02',
            '3eme Arrondissement': 'ARR03',
            '4eme Arrondissement': 'ARR04',
            '5eme Arrondissement': 'ARR05',
            '6eme Arrondissement': 'ARR06',
            '7eme Arrondissement': 'ARR07',
        };
        return map[name.trim()] || 'X';
    }
    titreCase(str) {
        return str
            .toLowerCase()
            .split(' ')
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
    }
};
exports.BatimentService = BatimentService;
exports.BatimentService = BatimentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], BatimentService);
//# sourceMappingURL=batiment.service.js.map