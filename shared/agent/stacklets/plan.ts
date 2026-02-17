import { TrainingPlan, TrainingRequest, TrainingStep } from '../types.js';
import { AuditLogger } from './audit.js';

/**
 * Training Planner - Execution Pillar (Reasoning/Planning)
 * 
 * Creates structured training plans based on the request.
 * This is where "LLM reasoning" would sit in a real system.
 */

export class TrainingPlanner {
  private audit: AuditLogger;

  constructor(audit: AuditLogger) {
    this.audit = audit;
  }

  createPlan(request: TrainingRequest, distractionLevel: string): TrainingPlan {
    const plan = this.generatePlan(request, distractionLevel);

    this.audit.log(
      'plan_creation',
      'training_planner',
      'generate_training_plan',
      plan,
      `Created ${plan.difficulty} plan for ${request.type} training (${request.durationMinutes}min, energy: ${request.energy})`
    );

    return plan;
  }

  private generatePlan(request: TrainingRequest, distractionLevel: string): TrainingPlan {
    const type = request.type.toLowerCase();
    
    // Adjust difficulty based on energy and distractions
    let difficulty: 'easy' | 'medium' | 'challenging' = 'medium';
    
    if (request.energy === 'tired' || request.energy === 'low') {
      difficulty = 'easy';
    } else if (distractionLevel === 'high') {
      difficulty = 'challenging';
    }

    // Generate steps based on training type
    const steps = this.getStepsForType(type, request.durationMinutes, difficulty);

    return {
      steps,
      totalDuration: request.durationMinutes,
      difficulty
    };
  }

  private getStepsForType(type: string, totalMinutes: number, difficulty: string): TrainingStep[] {
    // Recall training plan
    if (type.includes('recall') || type.includes('come')) {
      const steps: TrainingStep[] = [
        {
          name: 'Warm-up engagement',
          durationMinutes: 2,
          description: 'Get Obi focused with eye contact and name recognition'
        }
      ];

      if (difficulty === 'easy') {
        steps.push(
          {
            name: 'Short-distance recall',
            durationMinutes: totalMinutes - 4,
            description: 'Practice recall from 5-10 feet with minimal distractions'
          },
          {
            name: 'Cool-down play',
            durationMinutes: 2,
            description: 'End session with positive play experience'
          }
        );
      } else if (difficulty === 'medium') {
        steps.push(
          {
            name: 'Medium-distance recall',
            durationMinutes: Math.floor((totalMinutes - 4) / 2),
            description: 'Practice recall from 15-20 feet'
          },
          {
            name: 'Recall with mild distractions',
            durationMinutes: Math.ceil((totalMinutes - 4) / 2),
            description: 'Add toys or treat distractions during recall'
          },
          {
            name: 'Cool-down play',
            durationMinutes: 2,
            description: 'End with tug or fetch'
          }
        );
      } else {
        steps.push(
          {
            name: 'Long-distance recall',
            durationMinutes: Math.floor((totalMinutes - 4) / 2),
            description: 'Practice recall from 30+ feet in open space'
          },
          {
            name: 'High-distraction recall',
            durationMinutes: Math.ceil((totalMinutes - 4) / 2),
            description: 'Recall with significant environmental distractions'
          },
          {
            name: 'Cool-down',
            durationMinutes: 2,
            description: 'Calm sniffing walk to end session'
          }
        );
      }

      return steps;
    }

    // Sit/Stay training plan
    if (type.includes('sit') || type.includes('stay')) {
      return [
        {
          name: 'Warm-up sits',
          durationMinutes: 2,
          description: 'Quick sit repetitions to get focused'
        },
        {
          name: 'Duration building',
          durationMinutes: totalMinutes - 4,
          description: `Gradually increase sit-stay duration (${difficulty} level)`
        },
        {
          name: 'Cool-down',
          durationMinutes: 2,
          description: 'End with easy wins and treats'
        }
      ];
    }

    // Leash training plan
    if (type.includes('leash') || type.includes('walk')) {
      return [
        {
          name: 'Leash introduction',
          durationMinutes: 2,
          description: 'Let Obi get comfortable with leash on'
        },
        {
          name: 'Loose leash practice',
          durationMinutes: totalMinutes - 4,
          description: `Practice stop-and-go, rewarding loose leash (${difficulty})`
        },
        {
          name: 'Cool-down walk',
          durationMinutes: 2,
          description: 'Relaxed sniff walk to end'
        }
      ];
    }

    // Generic training plan
    return [
      {
        name: 'Engagement warm-up',
        durationMinutes: 2,
        description: 'Build focus and connection'
      },
      {
        name: `${type} training`,
        durationMinutes: totalMinutes - 4,
        description: `Practice ${type} skills at ${difficulty} level`
      },
      {
        name: 'Cool-down',
        durationMinutes: 2,
        description: 'End on a positive note'
      }
    ];
  }
}
