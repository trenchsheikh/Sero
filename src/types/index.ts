export type RelationshipType = 'family' | 'friend' | 'partner' | 'work' | 'other';

export interface Person {
  id: string;
  name: string;
  emoji?: string;
  relationshipType: RelationshipType;
  birthday?: string;
  tags?: string[];
  createdAt: string;
}

export interface PersonInput {
  name: string;
  emoji?: string;
  relationshipType: RelationshipType;
  birthday?: string;
  tags?: string[];
}

export type MomentCategory = 'gift' | 'food' | 'trip' | 'conversation' | 'other';

export interface Moment {
  id: string;
  personId: string;
  category: MomentCategory;
  text: string;
  createdAt: string;
}

export interface MomentInput {
  personId: string;
  category: MomentCategory;
  text: string;
}

