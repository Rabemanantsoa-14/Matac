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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BatimentController = void 0;
const common_1 = require("@nestjs/common");
const batiment_service_1 = require("./batiment.service");
const path = require("path");
const fs = require("fs");
let BatimentController = class BatimentController {
    batimentService;
    constructor(batimentService) {
        this.batimentService = batimentService;
    }
    async getGeoJson() {
        return await this.batimentService.getGeoJson();
    }
    async genererLotsEtTelecharger(res) {
        const result = await this.batimentService.genererLotsAvecNumerotationFormatee();
        const exportDir = path.resolve('export');
        if (!fs.existsSync(exportDir)) {
            fs.mkdirSync(exportDir);
        }
        const filePath = path.join(exportDir, 'lots_batiments.json');
        fs.writeFileSync(filePath, JSON.stringify(result.lots, null, 2), 'utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="lots_batiments.json"');
        res.setHeader('Content-Type', 'application/json');
        res.sendFile(filePath, (err) => {
            if (err) {
                console.error('Erreur lors de l\'envoi du fichier:', err);
                res.status(500).send('Erreur lors du téléchargement');
            }
            else {
            }
        });
    }
};
exports.BatimentController = BatimentController;
__decorate([
    (0, common_1.Get)('geoJson'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BatimentController.prototype, "getGeoJson", null);
__decorate([
    (0, common_1.Post)('generer-lots'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BatimentController.prototype, "genererLotsEtTelecharger", null);
exports.BatimentController = BatimentController = __decorate([
    (0, common_1.Controller)('batiment'),
    __metadata("design:paramtypes", [batiment_service_1.BatimentService])
], BatimentController);
//# sourceMappingURL=batiment.controller.js.map