from flask import Flask, jsonify
from config import Config
from extensions import db, jwt, cors
from routes.api import api_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    app.register_blueprint(api_bp)

    @app.get("/api/health")
    def health():
        return jsonify({"success": True, "status": "healthy"})

    with app.app_context():
        db.create_all()

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
