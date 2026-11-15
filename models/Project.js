const Stage = require('./Stage');
const { WORK_TYPES, RATES } = require('../config/constants');
const { roundMoney } = require('../utils/money');

class Project {
    constructor({ id, name, stages = [] }) {
        this.id = id;
        this.name = name;
        this.stages = stages.map((stage) => new Stage(stage));
    }

    static uniqueNames(names) {
        const unique = new Map();
        for (const name of names) {
            const key = name.trim().toLowerCase().replace(/\s+/g, ' ');
            if (!unique.has(key)) unique.set(key, name.trim());
        }
        return Array.from(unique.values());
    }

    getTotalHours() {
        return this.stages.reduce((sum, stage) => sum + stage.hours, 0);
    }

    getTotalCost() {
        return this.stages.reduce((sum, stage) => sum + stage.getCost(), 0);
    }

    getSpecialistsCount() {
        return Project.uniqueNames(this.stages.map((stage) => stage.employeeName)).length;
    }

    getWorkTypeSummary() {
        const summary = [];
        for (const [workType, label] of Object.entries(WORK_TYPES)) {
            const stages = this.stages.filter((stage) => stage.workType === workType);
            if (stages.length === 0) continue;

            const specialists = Project.uniqueNames(stages.map((stage) => stage.employeeName));
            summary.push({
                workType,
                label,
                specialistsCount: specialists.length,
                specialists,
                hours: stages.reduce((sum, stage) => sum + stage.hours, 0),
                cost: roundMoney(stages.reduce((sum, stage) => sum + stage.getCost(), 0))
            });
        }
        return summary;
    }

        getCommercialCalculation() {
        const baseCost = this.getTotalCost();
        const overheads = baseCost * RATES.OVERHEAD;
        const riskBuffer = baseCost * RATES.RISK_BUFFER;
        const subtotal = baseCost + overheads + riskBuffer;
        const vat = subtotal * RATES.VAT;

        return {
            baseCost: roundMoney(baseCost),
            overheads: roundMoney(overheads),
            riskBuffer: roundMoney(riskBuffer),
            subtotal: roundMoney(subtotal),
            vat: roundMoney(vat),
            total: roundMoney(subtotal + vat),
            rates: { ...RATES }
        };
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            totalHours: this.getTotalHours(),
            totalCost: roundMoney(this.getTotalCost()),
            specialistsCount: this.getSpecialistsCount(),
            workTypes: this.getWorkTypeSummary(),
            stages: this.stages.map((stage) => stage.toJSON()),
            commercial: this.getCommercialCalculation()
        };
    }
}

module.exports = Project;
