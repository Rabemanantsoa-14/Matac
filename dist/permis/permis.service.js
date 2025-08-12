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
exports.PermisService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const permi_entity_1 = require("./entities/permi.entity");
const typeorm_2 = require("typeorm");
const notification_service_1 = require("../notification/notification.service");
let PermisService = class PermisService {
    permiRepository;
    notificationService;
    dataSource;
    constructor(permiRepository, notificationService, dataSource) {
        this.permiRepository = permiRepository;
        this.notificationService = notificationService;
        this.dataSource = dataSource;
    }
    async create(createPermiDto) {
        const { latitude, longitude, surface } = createPermiDto;
        const radius = Math.sqrt(surface / Math.PI);
        const conflictResult = await this.dataSource.query(`
    WITH new_geom AS (
      SELECT ST_Transform(
               ST_Buffer(
                 ST_Transform(
                   ST_SetSRID(ST_MakePoint($1, $2), 4326),
                   3857
                 ),
                 $3
               ),
             4326) AS geom
    )
    SELECT EXISTS (
      SELECT 1 FROM demande_permis dp, new_geom ng
      WHERE ST_Intersects(dp.geom, ng.geom)
    ) AS conflict,
    (SELECT ST_AsGeoJSON(geom) FROM new_geom) AS geom;
    `, [longitude, latitude, radius]);
        const conflict = conflictResult[0].conflict;
        const geomGeoJson = JSON.parse(conflictResult[0].geom);
        if (conflict) {
            throw new common_1.ConflictException('Zone en conflit avec une autre demande.');
        }
        const permi = this.permiRepository.create({
            ...createPermiDto,
            geom: geomGeoJson,
        });
        const saved = await this.permiRepository.save(permi);
        await this.notificationService.notifyAdminOnNewPermis(saved);
        return {
            message: "Enregistrement avec succès et notification envoyée",
        };
    }
    async checkConflict(dto) {
        const { latitude, longitude, surface } = dto;
        const radius = Math.sqrt(surface / Math.PI);
        const result = await this.dataSource.query(`
      WITH new_geom AS (
        SELECT ST_Transform(
                 ST_Buffer(
                   ST_Transform(
                     ST_SetSRID(ST_MakePoint($1, $2), 4326),
                     3857
                   ),
                   $3
                 ),
               4326) AS geom
      )
      SELECT EXISTS (
        SELECT 1 FROM demande_permis dp, new_geom ng
        WHERE ST_Intersects(dp.geom, ng.geom)
      ) AS conflict;
    `, [longitude, latitude, radius]);
        return result[0].conflict;
    }
    async findAll() {
        return this.permiRepository.find();
    }
    async findOne(id_utilisateur) {
        return await this.permiRepository.find({
            where: { id_utilisateur },
            select: {
                piece_joint: true,
                statut: true,
            }
        });
    }
    async findAllWithUsers() {
        return await this.permiRepository
            .createQueryBuilder("permi")
            .leftJoin("users", "user", "user.id = permi.id_utilisateur")
            .select([
            "permi.id",
            "permi.piece_joint",
            "permi.statut",
            "permi.latitude",
            "permi.longitude",
            "user.nom",
            "user.prenom",
            "user.adresse",
            "user.email",
            "user.telephone",
            "user.cin"
        ])
            .getRawMany();
    }
    async update(id, updatePermiDto) {
        const permi = await this.permiRepository.findOneBy({ id });
        if (!permi) {
            throw new common_1.NotFoundException('Permis introuvable');
        }
        Object.assign(permi, updatePermiDto);
        const updatedPermi = await this.permiRepository.save(permi);
        await this.notificationService.notifyClientOnPermisUpdate(updatedPermi, updatedPermi.statut);
        return updatedPermi;
    }
    async getStatusPermi(statut) {
        return this.permiRepository.count({
            where: { statut },
        });
    }
    async getPermi() {
        return this.permiRepository.count();
    }
    async remove(id) {
        const permi = await this.findOne(id);
        if (!permi) {
            throw new common_1.NotFoundException();
        }
        return await this.permiRepository.delete(permi);
    }
};
exports.PermisService = PermisService;
exports.PermisService = PermisService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(permi_entity_1.Permi)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        notification_service_1.NotificationService,
        typeorm_2.DataSource])
], PermisService);
//# sourceMappingURL=permis.service.js.map