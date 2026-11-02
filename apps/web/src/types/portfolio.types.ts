
export interface Portfolio {
    id?: number;
    name: string;
    title: string;
    about: string;
    email: string;
    phone?: string;
    linkedin?: string;
    github?: string;
}

export interface Project {
    id: number;
    title: string;
    description: string;
    technologies?: string[];
    liveUrl?: string;
    githubUrl?: string;
}

export interface Skill {
    id: number;
    name: string;
    category?: string;
}

export interface Education {
    id: number;
    degree: string;
    institution: string;
    startYear?: number;
    endYear?: number;
    description?: string;
}
