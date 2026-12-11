import {
  CARTEventClass,
  ControllerDecision,
  GameFeatures,
  LDAZoneClass,
  MLPredictionResult,
} from './types';
import { CARTClassifier } from './cart';
import { LDAClassifier } from './lda';

export class MLGameController {
  cart: CARTClassifier;
  lda: LDAClassifier;

  constructor(cart: CARTClassifier, lda: LDAClassifier) {
    this.cart = cart;
    this.lda = lda;
  }

  evaluate(features: GameFeatures): MLPredictionResult {
    const cartResult = this.cart.predict(features);
    const ldaResult = this.lda.predict(features);

    const controllerAction = this.synthesizeDecision(
      cartResult.prediction,
      ldaResult.prediction,
      features
    );

    return {
      cartEvent: cartResult.prediction,
      cartProbabilities: cartResult.probabilities,
      cartActiveNodeId: cartResult.activeNodeId,
      cartPath: cartResult.path,
      ldaZone: ldaResult.prediction,
      ldaScores: ldaResult.scores,
      ldaCoordinates: ldaResult.coordinates,
      controllerAction,
    };
  }

  private synthesizeDecision(
    cartEvent: CARTEventClass,
    ldaZone: LDAZoneClass,
    features: GameFeatures
  ): ControllerDecision {
    // 1. Base default decision
    let title = 'Corridor Exploration';
    let description = 'Navigating quiet labyrinth corridors.';
    let statusColor = '#38bdf8'; // Sky blue
    let audioCue: ControllerDecision['audioCue'] = 'calm';

    const enemyModifier: {
      speedMultiplier: number;
      aggroRange: number;
      mode: 'PATROL' | 'AMBUSH' | 'TRACKING' | 'PASSIVE';
    } = {
      speedMultiplier: 0.8,
      aggroRange: 3.5,
      mode: 'PATROL',
    };

    const trapModifier = {
      armed: false,
      lethalMultiplier: 1.0,
      defusable: false,
    };

    const playerModifier = {
      speedMultiplier: 1.0,
      passiveHealthRegen: 0,
      damageReduction: 0,
    };

    const interactionAvailable = {
      canUnlockDoor: false,
      canLootTreasure: false,
      canInspectClue: false,
      canExit: false,
    };

    // 2. Fused decision logic combining CART (Tactical Event) + LDA (Strategic Zone)
    if (cartEvent === 'ENEMY') {
      if (ldaZone === 'DANGER_ZONE') {
        title = 'CRITICAL AMBUSH';
        description =
          'CART detected nearby enemy inside LDA Danger Zone! Stalkers accelerate with heightened aggression.';
        statusColor = '#ef4444'; // Red
        audioCue = 'danger';
        enemyModifier.speedMultiplier = 1.35;
        enemyModifier.aggroRange = 6.0;
        enemyModifier.mode = 'AMBUSH';
        playerModifier.speedMultiplier = 1.1; // Adrenaline rush
      } else {
        title = 'PERIPHERAL STALKER';
        description =
          'Enemy detected by CART, but LDA reports safe surroundings. Enemy is patrolling cautiously.';
        statusColor = '#f97316'; // Orange
        audioCue = 'tension';
        enemyModifier.speedMultiplier = 1.0;
        enemyModifier.aggroRange = 4.2;
        enemyModifier.mode = 'TRACKING';
      }
    } else if (cartEvent === 'TRAP') {
      if (ldaZone === 'DANGER_ZONE') {
        title = 'LETHAL HAZARD SECTOR';
        description =
          'Armed spike & poison plates active in hazard zone! Instant trigger on contact.';
        statusColor = '#dc2626'; // Deep red
        audioCue = 'danger';
        trapModifier.armed = true;
        trapModifier.lethalMultiplier = 1.6;
        trapModifier.defusable = false;
        playerModifier.damageReduction = 0;
      } else {
        title = 'DETECTED TRIPWIRE';
        description =
          'CART reveals trap mechanism in calm zone. Tripwire telegraphed; defusing available.';
        statusColor = '#eab308'; // Amber
        audioCue = 'tension';
        trapModifier.armed = true;
        trapModifier.lethalMultiplier = 0.8;
        trapModifier.defusable = true;
      }
    } else if (cartEvent === 'TREASURE') {
      if (ldaZone === 'TREASURE_ZONE') {
        title = 'VAULT SANCTUARY';
        description =
          'CART localized ancient treasure vault aligned with LDA Treasure Zone. Relic interaction unlocked!';
        statusColor = '#10b981'; // Emerald
        audioCue = 'victory';
        enemyModifier.speedMultiplier = 0.6;
        enemyModifier.aggroRange = 2.0;
        enemyModifier.mode = 'PASSIVE';
        playerModifier.passiveHealthRegen = 2.0; // HP per sec
        interactionAvailable.canLootTreasure = features.treasure_distance < 2.0;
      } else {
        title = 'TREASURE RESONANCE';
        description =
          'Glimmer of the hidden vault detected nearby. Follow the golden frequency.';
        statusColor = '#22c55e'; // Green
        audioCue = 'discovery';
        interactionAvailable.canLootTreasure = features.treasure_distance < 1.5;
      }
    } else if (cartEvent === 'CLUE') {
      title = 'ANCIENT RUNIC CLUE';
      description =
        'CART identifies illuminated inscription. Inspect to uncover maze secrets and boost score.';
      statusColor = '#a855f7'; // Purple
      audioCue = 'discovery';
      interactionAvailable.canInspectClue = true;
      if (ldaZone === 'TREASURE_ZONE') {
        playerModifier.passiveHealthRegen = 1.0;
      }
    } else if (cartEvent === 'LOCKED_DOOR') {
      if (ldaZone === 'DANGER_ZONE') {
        title = 'BLOCKED SANCTUARY GATE';
        description =
          'Iron portcullis locked under hostile territory! Requires key to breach before stalkers close in.';
        statusColor = '#f43f5e'; // Rose
        audioCue = 'tension';
        interactionAvailable.canUnlockDoor = features.has_key === 1;
      } else {
        title = 'KEYHOLE MECHANISM';
        description =
          'Secure door barrier identified by CART. Insert collected bronze key to open.';
        statusColor = '#3b82f6'; // Blue
        audioCue = 'tension';
        interactionAvailable.canUnlockDoor = features.has_key === 1;
      }
    } else {
      // SAFE
      if (ldaZone === 'TREASURE_ZONE') {
        title = 'INNER SANCTUM';
        description =
          'Safe clearing inside treasure grounds. Calming aura restores player vitality.';
        statusColor = '#06b6d4'; // Cyan
        audioCue = 'calm';
        playerModifier.passiveHealthRegen = 1.5;
        playerModifier.speedMultiplier = 1.05;
      } else if (ldaZone === 'DANGER_ZONE') {
        title = 'TENSE SUSPENSE';
        description =
          'No immediate threat localized, but LDA detects high latent hazard presence. Tread carefully.';
        statusColor = '#eab308'; // Amber
        audioCue = 'tension';
        enemyModifier.speedMultiplier = 1.1;
      } else {
        title = 'STEALTH HAVEN';
        description =
          'Low threat environment. Normal walking pace and passive sensory scanning.';
        statusColor = '#64748b'; // Slate
        audioCue = 'calm';
        playerModifier.passiveHealthRegen = 0.5;
      }
    }

    // Exit check: If exit is within reach and player has treasure
    if (features.exit_distance < 2.0) {
      interactionAvailable.canExit = true;
    }

    return {
      title,
      description,
      enemyModifier,
      trapModifier,
      playerModifier,
      interactionAvailable,
      audioCue,
      statusColor,
    };
  }
}
