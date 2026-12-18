import RAPIER from '@dimforge/rapier3d-compat';

export class PhysicsManager {
  public world!: RAPIER.World;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    await RAPIER.init();
    this.world = new RAPIER.World({ x: 0, y: -22.0, z: 0 });
    this.initialized = true;
  }

  resetWorld(): void {
    if (!this.initialized) return;
    this.world.free();
    this.world = new RAPIER.World({ x: 0, y: -22.0, z: 0 });
  }

  step(dt: number): void {
    if (!this.initialized) return;
    this.world.timestep = Math.min(dt, 0.05);
    this.world.step();
  }

  createStaticBox(
    x: number,
    y: number,
    z: number,
    hx: number,
    hy: number,
    hz: number
  ): { body: RAPIER.RigidBody; collider: RAPIER.Collider } {
    const bodyDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z);
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.cuboid(hx, hy, hz).setFriction(0.6);
    const collider = this.world.createCollider(colliderDesc, body);
    return { body, collider };
  }

  createKinematicBox(
    x: number,
    y: number,
    z: number,
    hx: number,
    hy: number,
    hz: number
  ): { body: RAPIER.RigidBody; collider: RAPIER.Collider } {
    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(x, y, z);
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.cuboid(hx, hy, hz).setFriction(0.8);
    const collider = this.world.createCollider(colliderDesc, body);
    return { body, collider };
  }

  createStaticCylinder(
    x: number,
    y: number,
    z: number,
    radius: number,
    halfHeight: number
  ): { body: RAPIER.RigidBody; collider: RAPIER.Collider } {
    const bodyDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z);
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.cylinder(halfHeight, radius);
    const collider = this.world.createCollider(colliderDesc, body);
    return { body, collider };
  }

  createPlayerCapsule(
    x: number,
    y: number,
    z: number,
    radius = 0.4,
    halfHeight = 0.55
  ): { body: RAPIER.RigidBody; collider: RAPIER.Collider } {
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(x, y, z)
      .lockRotations()
      .setLinearDamping(0.2);
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.capsule(halfHeight, radius)
      .setFriction(0.0)
      .setRestitution(0.0);
    const collider = this.world.createCollider(colliderDesc, body);
    return { body, collider };
  }

  raycast(
    origin: { x: number; y: number; z: number },
    dir: { x: number; y: number; z: number },
    maxToi: number,
    excludeBody?: RAPIER.RigidBody
  ): RAPIER.RayColliderHit | null {
    const ray = new RAPIER.Ray(origin, dir);
    return this.world.castRay(
      ray,
      maxToi,
      true,
      undefined,
      undefined,
      undefined,
      excludeBody
    );
  }
}
