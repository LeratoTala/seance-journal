from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_cors import CORS

db = SQLAlchemy()
bcrypt = Bcrypt()


def create_app(config=None):
    app = Flask(__name__)

    app.config.from_object('app.config.Config')
    if config:
        app.config.update(config)

    db.init_app(app)
    bcrypt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    from app.routes.auth import auth_bp
    from app.routes.entries import entries_bp
    from app.routes.sync import sync_bp

    app.register_blueprint(auth_bp,    url_prefix='/api/auth')
    app.register_blueprint(entries_bp, url_prefix='/api/entries')
    app.register_blueprint(sync_bp,    url_prefix='/api/sync')

    with app.app_context():
        db.create_all()

    return app
