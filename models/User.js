const { ROLE } = require('../config/constants');

class User {
    constructor({ id, login, role }) {
        this.id = id;
        this.login = login;
        this.role = role;
    }

    isAdmin() {
        return this.role === ROLE.ADMIN;
    }

    toPublic() {
        return { id: this.id, login: this.login, role: this.role };
    }
}

module.exports = User;
