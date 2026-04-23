import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import {
  BookOpen,
  Video,
  FileText,
  HelpCircle,
  ClipboardList,
  File,
  Plus,
  Trash2,
  Edit,
  Eye,
  Save,
  Upload,
  PlayCircle,
  CheckCircle,
  Clock,
  Users,
  Settings,
  GripVertical
} from 'lucide-react';
import { toast } from 'sonner';

interface CourseModule {
  id: string;
  type: 'video' | 'text' | 'quiz' | 'assignment' | 'resource' | 'workshop';
  title: string;
  description?: string;
  content?: string;
  duration?: number;
  isRequired: boolean;
  order: number;
}

interface CourseSection {
  id: string;
  title: string;
  description?: string;
  modules: CourseModule[];
  order: number;
}

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  duration: number;
  price: number;
  is_featured: boolean;
  status: 'draft' | 'published' | 'archived';
  sections: CourseSection[];
  learning_objectives: string[];
  prerequisites: string[];
  tags: string[];
}

export const LMSCourseBuilder: React.FC = () => {
  const [course, setCourse] = useState<Course>({
    id: '',
    title: '',
    description: '',
    difficulty: 'beginner',
    duration: 0,
    price: 0,
    is_featured: false,
    status: 'draft',
    sections: [],
    learning_objectives: [],
    prerequisites: [],
    tags: []
  });

  const [selectedSection, setSelectedSection] = useState<CourseSection | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const moduleTypes = [
    { type: 'video', label: 'Video Lesson', icon: Video, color: 'blue' },
    { type: 'text', label: 'Text Content', icon: FileText, color: 'green' },
    { type: 'quiz', label: 'Quiz', icon: HelpCircle, color: 'purple' },
    { type: 'assignment', label: 'Assignment', icon: ClipboardList, color: 'orange' },
    { type: 'resource', label: 'Resource', icon: File, color: 'gray' },
    { type: 'workshop', label: 'Live Workshop', icon: PlayCircle, color: 'red' }
  ];

  const addSection = () => {
    const newSection: CourseSection = {
      id: `section-${Date.now()}`,
      title: 'New Section',
      description: '',
      modules: [],
      order: course.sections.length
    };

    setCourse(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));

    setSelectedSection(newSection);
  };

  const addModule = (sectionId: string, type: CourseModule['type']) => {
    const moduleTypeInfo = moduleTypes.find(mt => mt.type === type);
    const newModule: CourseModule = {
      id: `module-${Date.now()}`,
      type,
      title: `New ${moduleTypeInfo?.label || 'Module'}`,
      description: '',
      content: '',
      duration: 0,
      isRequired: true,
      order: 0
    };

    setCourse(prev => ({
      ...prev,
      sections: prev.sections.map(section => {
        if (section.id === sectionId) {
          const updatedModules = [...section.modules, { ...newModule, order: section.modules.length }];
          return { ...section, modules: updatedModules };
        }
        return section;
      })
    }));

    toast.success(`${moduleTypeInfo?.label} added to section`);
  };

  const updateSection = (sectionId: string, updates: Partial<CourseSection>) => {
    setCourse(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId ? { ...section, ...updates } : section
      )
    }));

    if (selectedSection?.id === sectionId) {
      setSelectedSection(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const updateModule = (sectionId: string, moduleId: string, updates: Partial<CourseModule>) => {
    setCourse(prev => ({
      ...prev,
      sections: prev.sections.map(section => {
        if (section.id === sectionId) {
          return {
            ...section,
            modules: section.modules.map(module =>
              module.id === moduleId ? { ...module, ...updates } : module
            )
          };
        }
        return section;
      })
    }));
  };

  const deleteModule = (sectionId: string, moduleId: string) => {
    setCourse(prev => ({
      ...prev,
      sections: prev.sections.map(section => {
        if (section.id === sectionId) {
          return {
            ...section,
            modules: section.modules.filter(module => module.id !== moduleId)
          };
        }
        return section;
      })
    }));
    toast.success('Module deleted');
  };

  const deleteSection = (sectionId: string) => {
    setCourse(prev => ({
      ...prev,
      sections: prev.sections.filter(section => section.id !== sectionId)
    }));
    
    if (selectedSection?.id === sectionId) {
      setSelectedSection(null);
    }
    
    toast.success('Section deleted');
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const { source, destination } = result;

    if (source.droppableId === destination.droppableId) {
      // Reordering within the same section
      const sectionId = source.droppableId;
      const section = course.sections.find(s => s.id === sectionId);
      if (!section) return;

      const reorderedModules = Array.from(section.modules);
      const [reorderedItem] = reorderedModules.splice(source.index, 1);
      reorderedModules.splice(destination.index, 0, reorderedItem);

      // Update order numbers
      const updatedModules = reorderedModules.map((module, index) => ({
        ...module,
        order: index
      }));

      updateSection(sectionId, { modules: updatedModules });
    }
  };

  const saveCourse = async () => {
    setSaving(true);
    try {
      // Calculate total duration
      const totalDuration = course.sections.reduce((total, section) => 
        total + section.modules.reduce((sectionTotal, module) => 
          sectionTotal + (module.duration || 0), 0
        ), 0
      );

      const courseToSave = {
        ...course,
        duration: totalDuration
      };

      // Here you would save to your backend
      console.log('Saving course:', courseToSave);
      
      toast.success('Course saved successfully');
    } catch (error) {
      console.error('Error saving course:', error);
      toast.error('Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const publishCourse = async () => {
    if (!course.title || course.sections.length === 0) {
      toast.error('Please add a title and at least one section before publishing');
      return;
    }

    setCourse(prev => ({ ...prev, status: 'published' }));
    await saveCourse();
    toast.success('Course published successfully');
  };

  const getModuleIcon = (type: string) => {
    const moduleType = moduleTypes.find(mt => mt.type === type);
    return moduleType?.icon || File;
  };

  const getModuleColor = (type: string) => {
    const moduleType = moduleTypes.find(mt => mt.type === type);
    return moduleType?.color || 'gray';
  };

  const calculateProgress = () => {
    const totalSteps = 5; // Basic info, sections, modules, preview, publish
    let completedSteps = 0;

    if (course.title && course.description) completedSteps++;
    if (course.sections.length > 0) completedSteps++;
    if (course.sections.some(s => s.modules.length > 0)) completedSteps++;
    if (course.learning_objectives.length > 0) completedSteps++;
    if (course.status === 'published') completedSteps++;

    return (completedSteps / totalSteps) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Course Progress</CardTitle>
              <CardDescription>
                Complete all sections to publish your course
              </CardDescription>
            </div>
            <Badge variant={course.status === 'published' ? 'default' : 'secondary'}>
              {course.status}
            </Badge>
          </div>
          <Progress value={calculateProgress()} className="w-full" />
        </CardHeader>
      </Card>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Information</CardTitle>
              <CardDescription>
                Basic information about your course
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Course Title *</Label>
                  <Input
                    id="title"
                    value={course.title}
                    onChange={(e) => setCourse(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter course title"
                  />
                </div>
                <div>
                  <Label htmlFor="difficulty">Difficulty Level</Label>
                  <Select value={course.difficulty} onValueChange={(value: any) => setCourse(prev => ({ ...prev, difficulty: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="expert">Expert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Course Description</Label>
                <Textarea
                  id="description"
                  value={course.description}
                  onChange={(e) => setCourse(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe what students will learn in this course"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={course.price}
                    onChange={(e) => setCourse(prev => ({ ...prev, price: Number(e.target.value) }))}
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-8">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={course.is_featured}
                    onChange={(e) => setCourse(prev => ({ ...prev, is_featured: e.target.checked }))}
                  />
                  <Label htmlFor="featured">Featured Course</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sections List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Course Sections</CardTitle>
                  <Button size="sm" onClick={addSection}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Section
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {course.sections.map((section, index) => (
                    <div
                      key={section.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedSection?.id === section.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:bg-muted/50'
                      }`}
                      onClick={() => setSelectedSection(section)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{section.title}</h4>
                          <p className="text-xs text-muted-foreground">
                            {section.modules.length} modules
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSection(section.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {course.sections.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No sections yet. Add your first section to get started.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Section Editor */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  {selectedSection ? `Edit: ${selectedSection.title}` : 'Select a Section'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedSection ? (
                  <div className="space-y-6">
                    {/* Section Details */}
                    <div className="space-y-4">
                      <div>
                        <Label>Section Title</Label>
                        <Input
                          value={selectedSection.title}
                          onChange={(e) => updateSection(selectedSection.id, { title: e.target.value })}
                          placeholder="Section title"
                        />
                      </div>
                      <div>
                        <Label>Section Description</Label>
                        <Textarea
                          value={selectedSection.description || ''}
                          onChange={(e) => updateSection(selectedSection.id, { description: e.target.value })}
                          placeholder="Describe this section"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Module Types */}
                    <div>
                      <Label>Add Module</Label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                        {moduleTypes.map((moduleType) => {
                          const IconComponent = moduleType.icon;
                          return (
                            <Button
                              key={moduleType.type}
                              variant="outline"
                              className="h-auto py-3 flex flex-col items-center gap-2"
                              onClick={() => addModule(selectedSection.id, moduleType.type as any)}
                            >
                              <IconComponent className={`h-5 w-5 text-${moduleType.color}-500`} />
                              <span className="text-xs">{moduleType.label}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Modules List */}
                    <div>
                      <Label>Modules</Label>
                      <DragDropContext onDragEnd={handleDragEnd}>
                        <Droppable droppableId={selectedSection.id}>
                          {(provided) => (
                            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2 mt-2">
                              {selectedSection.modules.map((module, index) => {
                                const ModuleIcon = getModuleIcon(module.type);
                                const moduleColor = getModuleColor(module.type);
                                
                                return (
                                  <Draggable key={module.id} draggableId={module.id} index={index}>
                                    {(provided) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        className="p-3 border rounded-lg bg-card"
                                      >
                                        <div className="flex items-center gap-3">
                                          <div {...provided.dragHandleProps}>
                                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                                          </div>
                                          <ModuleIcon className={`h-4 w-4 text-${moduleColor}-500`} />
                                          <div className="flex-1">
                                            <Input
                                              value={module.title}
                                              onChange={(e) => updateModule(selectedSection.id, module.id, { title: e.target.value })}
                                              className="border-none p-0 h-auto font-medium"
                                            />
                                            <div className="flex items-center gap-2 mt-1">
                                              <Input
                                                type="number"
                                                value={module.duration || ''}
                                                onChange={(e) => updateModule(selectedSection.id, module.id, { duration: Number(e.target.value) })}
                                                placeholder="Duration (min)"
                                                className="w-32 h-6 text-xs"
                                              />
                                              <Badge variant="outline" className="text-xs">
                                                {module.type}
                                              </Badge>
                                            </div>
                                          </div>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => deleteModule(selectedSection.id, module.id)}
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                  </Draggable>
                                );
                              })}
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>
                      </DragDropContext>

                      {selectedSection.modules.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg mt-2">
                          <Plus className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No modules yet. Add your first module above.</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select a section from the left to edit its content</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Learning Objectives</CardTitle>
                <CardDescription>
                  What will students learn from this course?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {course.learning_objectives.map((objective, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={objective}
                        onChange={(e) => {
                          const updatedObjectives = [...course.learning_objectives];
                          updatedObjectives[index] = e.target.value;
                          setCourse(prev => ({ ...prev, learning_objectives: updatedObjectives }));
                        }}
                        placeholder="Learning objective"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const updatedObjectives = course.learning_objectives.filter((_, i) => i !== index);
                          setCourse(prev => ({ ...prev, learning_objectives: updatedObjectives }));
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCourse(prev => ({
                        ...prev,
                        learning_objectives: [...prev.learning_objectives, '']
                      }));
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Objective
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Prerequisites</CardTitle>
                <CardDescription>
                  What should students know before taking this course?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {course.prerequisites.map((prerequisite, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={prerequisite}
                        onChange={(e) => {
                          const updatedPrerequisites = [...course.prerequisites];
                          updatedPrerequisites[index] = e.target.value;
                          setCourse(prev => ({ ...prev, prerequisites: updatedPrerequisites }));
                        }}
                        placeholder="Prerequisite"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const updatedPrerequisites = course.prerequisites.filter((_, i) => i !== index);
                          setCourse(prev => ({ ...prev, prerequisites: updatedPrerequisites }));
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCourse(prev => ({
                        ...prev,
                        prerequisites: [...prev.prerequisites, '']
                      }));
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Prerequisite
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Course Preview</CardTitle>
                  <CardDescription>
                    How your course will appear to students
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={saveCourse} disabled={saving}>
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? 'Saving...' : 'Save Draft'}
                  </Button>
                  <Button onClick={publishCourse}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Publish Course
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Course Header */}
                <div className="border rounded-lg p-6 bg-gradient-to-r from-primary/10 to-primary/5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h1 className="text-2xl font-bold mb-2">{course.title || 'Course Title'}</h1>
                      <p className="text-muted-foreground mb-4">{course.description || 'Course description will appear here'}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {course.duration} minutes
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {course.difficulty}
                        </div>
                        <div className="flex items-center gap-1">
                          <BookOpen className="h-4 w-4" />
                          {course.sections.length} sections
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">${course.price}</div>
                      <Badge variant={course.is_featured ? 'default' : 'secondary'}>
                        {course.is_featured ? 'Featured' : 'Standard'}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Course Curriculum */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Course Curriculum</h3>
                  <div className="space-y-4">
                    {course.sections.map((section, sectionIndex) => (
                      <Card key={section.id}>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base">
                            Section {sectionIndex + 1}: {section.title}
                          </CardTitle>
                          {section.description && (
                            <CardDescription>{section.description}</CardDescription>
                          )}
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {section.modules.map((module, moduleIndex) => {
                              const ModuleIcon = getModuleIcon(module.type);
                              return (
                                <div key={module.id} className="flex items-center gap-3 p-2 rounded hover:bg-muted/50">
                                  <ModuleIcon className="h-4 w-4 text-muted-foreground" />
                                  <span className="flex-1">{module.title}</span>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Badge variant="outline" className="text-xs">
                                      {module.type}
                                    </Badge>
                                    {module.duration && (
                                      <span>{module.duration} min</span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Learning Objectives */}
                {course.learning_objectives.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">What You'll Learn</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {course.learning_objectives.filter(obj => obj.trim()).map((objective, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm">{objective}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Prerequisites */}
                {course.prerequisites.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Prerequisites</h3>
                    <div className="space-y-2">
                      {course.prerequisites.filter(prereq => prereq.trim()).map((prerequisite, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className="h-2 w-2 bg-primary rounded-full flex-shrink-0" />
                          <span className="text-sm">{prerequisite}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};