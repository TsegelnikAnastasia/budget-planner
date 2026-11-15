const { WORK_TYPES } = require('../config/constants');
const { roundMoney } = require('../utils/money');

class Stage {
    constructor({ id, workType, employeeName, hours, hourlyRate }) {
        this.id = id;
        this.workType = workType;
        this.employeeName = employeeName;
        this.hours = hours;
        this.hourlyRate = hourlyRate;
    }

    get workTypeLabel() {
        return WORK_TYPES[this.workType] || this.workType;
    }

    getCost() {
        return this.hours * this.hourlyRate;
    }

    toJSON() {
        return {
            id: this.id,
            workType: this.workType,
            workTypeLabel: this.workTypeLabel,
            employeeName: this.employeeName,
            hours: this.hours,
            hourlyRate: this.hourlyRate,
            cost: roundMoney(this.getCost())
        };
    }
}

module.exports = Stage;
