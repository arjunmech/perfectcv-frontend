import React, { useState } from 'react';
import { Download, Plus, Trash2, Zap, Lock, ChevronRight, Check } from 'lucide-react';
import html2pdf from 'html2pdf.js';

const PerfectCV = () => {
  const [currentPage, setCurrentPage] = useState('input');
  const [resumeData, setResumeData] = useState({
    basicDetails: {
      name: '',
      mobile: '',
      linkedin: '',
      email: '',
    },
    workExperience: [
      {
        id: 1,
        company: '',
        role: '',
        startDate: '',
        endDate: '',
        bulletPoints: [''],
      },
    ],
    education: [
      {
        id: 1,
        college: '',
        course: '',
        startDate: '',
        endDate: '',
        achievements: '',
      },
    ],
    customSections: [],
  });

  const [jobDescription, setJobDescription] = useState('');
  const [optimizedResume, setOptimizedResume] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('template1');
  const [freeDownloadsUsed, setFreeDownloadsUsed] = useState(0);
  const [isPremium, setIsPremium] = useState(false);

  // ATS Keywords Extraction
  const extractAtsKeywords = (text) => {
    const keywords = [];
    const patterns = [
      /\b(python|java|javascript|react|nodejs|sql|html|css|aws|docker|kubernetes|git|agile|scrum|ci\/cd|rest api|microservices|mongodb|postgresql)\b/gi,
      /\b(leadership|communication|problem.?solving|project.?management|team.?work|analytical|creative|strategic)\b/gi,
      /\b(\d+\+?\s*years?|expert|proficient|experienced|skilled|certified)\b/gi,
    ];

    patterns.forEach((pattern) => {
      const matches = text.match(pattern);
      if (matches) {
        keywords.push(...matches.map((m) => m.toLowerCase()));
      }
    });

    return [...new Set(keywords)];
  };

  // Optimize bullet points with keywords and metrics
  const optimizeBulletPoints = (bulletPoints, keywords) => {
    return bulletPoints
      .filter((bp) => bp.trim())
      .map((bullet) => {
        let optimized = bullet;

        keywords.forEach((keyword) => {
          const keywordRegex = new RegExp(`\\b${keyword}\\b`, 'gi');
          if (!keywordRegex.test(optimized)) {
            if (Math.random() > 0.7) {
              optimized = `${optimized} (${keyword})`;
            }
          }
        });

        const metricsRegex = /(\d+%|\$[\d,]+|[\d,]+\+?|x[\d.]+)/g;
        optimized = optimized.replace(metricsRegex, '<strong>$1</strong>');

        if (optimized.length > 150) {
          const sentences = optimized.split(/\.\s+/);
          optimized = sentences[0] + (sentences.length > 1 ? '...' : '');
        }

        return optimized;
      });
  };

  // Handle Resume Input
  const handleBasicDetailsChange = (field, value) => {
    setResumeData((prev) => ({
      ...prev,
      basicDetails: {
        ...prev.basicDetails,
        [field]: value,
      },
    }));
  };

  const handleWorkExperienceChange = (id, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const handleBulletPointChange = (expId, index, value) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((exp) =>
        exp.id === expId
          ? {
              ...exp,
              bulletPoints: exp.bulletPoints.map((bp, i) => (i === index ? value : bp)),
            }
          : exp
      ),
    }));
  };

  const addBulletPoint = (expId) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((exp) =>
        exp.id === expId
          ? { ...exp, bulletPoints: [...exp.bulletPoints, ''] }
          : exp
      ),
    }));
  };

  const addWorkExperience = () => {
    const newId = Math.max(...resumeData.workExperience.map((e) => e.id), 0) + 1;
    setResumeData((prev) => ({
      ...prev,
      workExperience: [
        ...prev.workExperience,
        {
          id: newId,
          company: '',
          role: '',
          startDate: '',
          endDate: '',
          bulletPoints: [''],
        },
      ],
    }));
  };

  const deleteWorkExperience = (id) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.filter((e) => e.id !== id),
    }));
  };

  const handleEducationChange = (id, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const addEducation = () => {
    const newId = Math.max(...resumeData.education.map((e) => e.id), 0) + 1;
    setResumeData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: newId,
          college: '',
          course: '',
          startDate: '',
          endDate: '',
          achievements: '',
        },
      ],
    }));
  };

  const deleteEducation = (id) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== id),
    }));
  };

  const addCustomSection = () => {
    const newId = Math.max(...resumeData.customSections.map((s) => s.id || 0), 0) + 1;
    setResumeData((prev) => ({
      ...prev,
      customSections: [
        ...prev.customSections,
        {
          id: newId,
          title: '',
          content: '',
        },
      ],
    }));
  };

  const handleCustomSectionChange = (id, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((sec) =>
        sec.id === id ? { ...sec, [field]: value } : sec
      ),
    }));
  };

  const deleteCustomSection = (id) => {
    setResumeData((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((s) => s.id !== id),
    }));
  };

  // Build Resume
  const handleBuildResume = () => {
    const keywords = extractAtsKeywords(jobDescription);
    const optimizedData = {
      ...resumeData,
      workExperience: resumeData.workExperience.map((exp) => ({
        ...exp,
        bulletPoints: optimizeBulletPoints(exp.bulletPoints, keywords),
      })),
    };
    setOptimizedResume(optimizedData);
    setCurrentPage('preview');
  };

  // Resume Templates
  const renderTemplate = (template) => {
    const data = optimizedResume || resumeData;

    const templates = {
      template1: (
        <div className="bg-white p-12 font-serif text-gray-900 leading-relaxed" style={{ fontFamily: 'Georgia, serif' }}>
          <div className="border-b-4 border-emerald-900 pb-4 mb-6">
            <h1 className="text-4xl font-bold text-emerald-900">{data.basicDetails.name}</h1>
            <div className="flex gap-4 text-sm mt-2 text-gray-600">
              <span>{data.basicDetails.mobile}</span>
              <span>•</span>
              <span>{data.basicDetails.email}</span>
              {data.basicDetails.linkedin && (
                <>
                  <span>•</span>
                  <span>{data.basicDetails.linkedin}</span>
                </>
              )}
            </div>
          </div>

          {data.workExperience.length > 0 && (
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-emerald-900 mb-3 border-b-2 border-emerald-900 pb-1">
                WORK EXPERIENCE
              </h2>
              {data.workExperience.map((exp) => (
                <div key={exp.id} className="mb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{exp.role}</h3>
                      <p className="text-gray-700 italic">{exp.company}</p>
                    </div>
                    <p className="text-sm text-gray-600">
                      {exp.startDate} - {exp.endDate}
                    </p>
                  </div>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    {exp.bulletPoints.map(
                      (bullet, idx) =>
                        bullet && (
                          <li
                            key={idx}
                            className="text-sm text-gray-700"
                            dangerouslySetInnerHTML={{ __html: bullet }}
                          />
                        )
                    )}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {data.education.length > 0 && (
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-emerald-900 mb-3 border-b-2 border-emerald-900 pb-1">
                EDUCATION
              </h2>
              {data.education.map((edu) => (
                <div key={edu.id} className="mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{edu.course}</h3>
                  <p className="text-gray-700">{edu.college}</p>
                  <p className="text-sm text-gray-600">
                    {edu.startDate} - {edu.endDate}
                  </p>
                  {edu.achievements && (
                    <p className="text-sm text-gray-700 mt-1">{edu.achievements}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {data.customSections.map((section) => (
            <div key={section.id} className="mb-6">
              <h2 className="text-2xl font-bold text-emerald-900 mb-3 border-b-2 border-emerald-900 pb-1">
                {section.title.toUpperCase()}
              </h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{section.content}</p>
            </div>
          ))}
        </div>
      ),

      template2: (
        <div className="bg-gray-50 p-12 font-sans text-gray-900" style={{ fontFamily: 'Trebuchet MS, sans-serif' }}>
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-800 text-white p-8 mb-8 rounded-lg">
            <h1 className="text-3xl font-bold">{data.basicDetails.name}</h1>
            <div className="flex gap-3 mt-3 text-sm">
              <span>{data.basicDetails.mobile}</span>
              <span>|</span>
              <span>{data.basicDetails.email}</span>
              {data.basicDetails.linkedin && (
                <>
                  <span>|</span>
                  <span>{data.basicDetails.linkedin}</span>
                </>
              )}
            </div>
          </div>

          {data.workExperience.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold bg-emerald-600 text-white p-2 mb-4 rounded">
                PROFESSIONAL EXPERIENCE
              </h2>
              {data.workExperience.map((exp) => (
                <div key={exp.id} className="mb-5 pl-4 border-l-4 border-emerald-600">
                  <div className="flex justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{exp.role}</h3>
                      <p className="text-emerald-600 font-semibold">{exp.company}</p>
                    </div>
                    <p className="text-sm text-gray-600">
                      {exp.startDate} - {exp.endDate}
                    </p>
                  </div>
                  <ul className="list-none mt-2 space-y-1">
                    {exp.bulletPoints.map(
                      (bullet, idx) =>
                        bullet && (
                          <li
                            key={idx}
                            className="text-sm text-gray-700 flex gap-2"
                          >
                            <span className="text-emerald-600 font-bold">▸</span>
                            <span dangerouslySetInnerHTML={{ __html: bullet }} />
                          </li>
                        )
                    )}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {data.education.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold bg-emerald-600 text-white p-2 mb-4 rounded">
                EDUCATION
              </h2>
              {data.education.map((edu) => (
                <div key={edu.id} className="mb-3 pl-4 border-l-4 border-emerald-600">
                  <h3 className="text-lg font-bold text-gray-900">{edu.course}</h3>
                  <p className="text-emerald-600 font-semibold">{edu.college}</p>
                  <p className="text-sm text-gray-600">
                    {edu.startDate} - {edu.endDate}
                  </p>
                  {edu.achievements && (
                    <p className="text-sm text-gray-700 mt-1">{edu.achievements}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {data.customSections.map((section) => (
            <div key={section.id} className="mb-8">
              <h2 className="text-xl font-bold bg-emerald-600 text-white p-2 mb-4 rounded">
                {section.title.toUpperCase()}
              </h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{section.content}</p>
            </div>
          ))}
        </div>
      ),

      template3: (
        <div className="bg-white p-12 font-sans text-gray-900" style={{ fontFamily: 'Calibri, sans-serif' }}>
          <div className="flex justify-between items-start mb-6 pb-4 border-b-4 border-gray-800">
            <div>
              <h1 className="text-3xl font-black text-gray-900">{data.basicDetails.name}</h1>
            </div>
            <div className="text-right text-sm">
              <p>{data.basicDetails.mobile}</p>
              <p>{data.basicDetails.email}</p>
              {data.basicDetails.linkedin && <p>{data.basicDetails.linkedin}</p>}
            </div>
          </div>

          {data.workExperience.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-black uppercase tracking-widest text-gray-800 mb-3">
                ○ EXPERIENCE
              </h2>
              {data.workExperience.map((exp) => (
                <div key={exp.id} className="mb-4">
                  <p className="font-bold text-gray-900">
                    {exp.role} — <span className="font-normal">{exp.company}</span>
                  </p>
                  <p className="text-xs text-gray-600 mb-2">
                    {exp.startDate} to {exp.endDate}
                  </p>
                  <ul className="space-y-1">
                    {exp.bulletPoints.map(
                      (bullet, idx) =>
                        bullet && (
                          <li
                            key={idx}
                            className="text-xs text-gray-700 ml-3"
                            dangerouslySetInnerHTML={{ __html: `• ${bullet}` }}
                          />
                        )
                    )}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {data.education.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-black uppercase tracking-widest text-gray-800 mb-3">
                ○ EDUCATION
              </h2>
              {data.education.map((edu) => (
                <div key={edu.id} className="mb-3">
                  <p className="font-bold text-gray-900">{edu.course}</p>
                  <p className="text-xs text-gray-700">{edu.college}</p>
                  <p className="text-xs text-gray-600">
                    {edu.startDate} - {edu.endDate}
                  </p>
                  {edu.achievements && (
                    <p className="text-xs text-gray-700">{edu.achievements}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {data.customSections.map((section) => (
            <div key={section.id} className="mb-6">
              <h2 className="text-sm font-black uppercase tracking-widest text-gray-800 mb-3">
                ○ {section.title.toUpperCase()}
              </h2>
              <p className="text-xs text-gray-700 whitespace-pre-wrap">{section.content}</p>
            </div>
          ))}
        </div>
      ),
    };

    return templates[template] || templates.template1;
  };

  // Download PDF
  const downloadResume = () => {
    if (freeDownloadsUsed >= 2 && !isPremium) {
      setCurrentPage('pricing');
      return;
    }

    const element = document.getElementById('resume-preview');
    const opt = {
      margin: 10,
      filename: `${resumeData.basicDetails.name}-cv.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' },
    };

    html2pdf().set(opt).from(element).save();

    if (!isPremium) {
      setFreeDownloadsUsed(freeDownloadsUsed + 1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-black tracking-tight">PerfectCV</h1>
              <p className="text-emerald-100 text-sm">AI-Powered CV Optimization for India</p>
            </div>
            <div className="text-right">
              <p className="text-emerald-100 text-xs">
                {!isPremium ? `Free downloads: ${freeDownloadsUsed}/2` : 'Premium Member'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Page: Resume Input */}
      {currentPage === 'input' && (
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="space-y-8">
            {/* Basic Details */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-emerald-600">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Zap className="w-6 h-6 text-emerald-600" />
                Basic Details
              </h2>
              <div className="grid grid-cols-2 gap-6">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={resumeData.basicDetails.name}
                  onChange={(e) => handleBasicDetailsChange('name', e.target.value)}
                  className="col-span-2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
                />
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  value={resumeData.basicDetails.mobile}
                  onChange={(e) => handleBasicDetailsChange('mobile', e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={resumeData.basicDetails.email}
                  onChange={(e) => handleBasicDetailsChange('email', e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
                />
                <input
                  type="url"
                  placeholder="LinkedIn Profile URL"
                  value={resumeData.basicDetails.linkedin}
                  onChange={(e) => handleBasicDetailsChange('linkedin', e.target.value)}
                  className="col-span-2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
                />
              </div>
            </div>

            {/* Work Experience */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-purple-600">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-purple-600" />
                  Work Experience
                </h2>
                <button
                  onClick={addWorkExperience}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" /> Add Experience
                </button>
              </div>

              {resumeData.workExperience.map((exp) => (
                <div key={exp.id} className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="Company Name"
                        value={exp.company}
                        onChange={(e) => handleWorkExperienceChange(exp.id, 'company', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Job Title / Role"
                        value={exp.role}
                        onChange={(e) => handleWorkExperienceChange(exp.id, 'role', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="month"
                          placeholder="Start Date"
                          value={exp.startDate}
                          onChange={(e) => handleWorkExperienceChange(exp.id, 'startDate', e.target.value)}
                          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                        <input
                          type="month"
                          placeholder="End Date"
                          value={exp.endDate}
                          onChange={(e) => handleWorkExperienceChange(exp.id, 'endDate', e.target.value)}
                          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => deleteWorkExperience(exp.id)}
                      className="text-red-500 hover:text-red-700 ml-4 mt-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">
                      Achievements & Responsibilities
                    </label>
                    {exp.bulletPoints.map((bullet, idx) => (
                      <textarea
                        key={idx}
                        placeholder={`What did you accomplish? (Describe in detail, include metrics, impact, and keywords)`}
                        value={bullet}
                        onChange={(e) => handleBulletPointChange(exp.id, idx, e.target.value)}
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                      />
                    ))}
                    <button
                      onClick={() => addBulletPoint(exp.id)}
                      className="text-purple-600 hover:text-purple-700 text-sm font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add Achievement
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Education */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-green-600">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-green-600" />
                  Education
                </h2>
                <button
                  onClick={addEducation}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" /> Add Education
                </button>
              </div>

              {resumeData.education.map((edu) => (
                <div key={edu.id} className="mb-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="College / University"
                        value={edu.college}
                        onChange={(e) => handleEducationChange(edu.id, 'college', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-green-500 outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Course / Degree"
                        value={edu.course}
                        onChange={(e) => handleEducationChange(edu.id, 'course', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-green-500 outline-none"
                      />
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <input
                          type="month"
                          placeholder="Start Date"
                          value={edu.startDate}
                          onChange={(e) => handleEducationChange(edu.id, 'startDate', e.target.value)}
                          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                        />
                        <input
                          type="month"
                          placeholder="End Date"
                          value={edu.endDate}
                          onChange={(e) => handleEducationChange(edu.id, 'endDate', e.target.value)}
                          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                        />
                      </div>
                      <textarea
                        placeholder="Notable achievements, awards, honors"
                        value={edu.achievements}
                        onChange={(e) => handleEducationChange(edu.id, 'achievements', e.target.value)}
                        rows="2"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                      />
                    </div>
                    <button
                      onClick={() => deleteEducation(edu.id)}
                      className="text-red-500 hover:text-red-700 ml-4 mt-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Sections */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-orange-600">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-orange-600" />
                  Additional Sections
                </h2>
                <button
                  onClick={addCustomSection}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" /> Add Section
                </button>
              </div>

              {resumeData.customSections.map((section) => (
                <div key={section.id} className="mb-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-start mb-3">
                    <input
                      type="text"
                      placeholder="Section Title (e.g., Skills, Certifications, Projects)"
                      value={section.title}
                      onChange={(e) => handleCustomSectionChange(section.id, 'title', e.target.value)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-semibold"
                    />
                    <button
                      onClick={() => deleteCustomSection(section.id)}
                      className="text-red-500 hover:text-red-700 ml-4"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <textarea
                    placeholder="Content for this section"
                    value={section.content}
                    onChange={(e) => handleCustomSectionChange(section.id, 'content', e.target.value)}
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none resize-none"
                  />
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-end">
              <button
                onClick={() => setCurrentPage('builder')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 transition shadow-lg hover:shadow-xl"
              >
                Continue to Builder <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page: Resume Builder */}
      {currentPage === 'builder' && (
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Job Description Input */}
            <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Description</h2>
              <textarea
                placeholder="Paste the job description here. PerfectCV will extract keywords and optimize your CV to match ATS requirements..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows="15"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
              />
              <button
                onClick={handleBuildResume}
                className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                Build CV
              </button>

              {/* Template Selection */}
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4">CV Style</h3>
                <div className="space-y-3">
                  {['template1', 'template2', 'template3'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedTemplate(t)}
                      className={`w-full text-left px-4 py-3 rounded-lg border-2 transition ${
                        selectedTemplate === t
                          ? 'border-emerald-600 bg-emerald-50'
                          : 'border-gray-200 hover:border-emerald-300'
                      }`}
                    >
                      <p className="font-semibold text-gray-900">
                        {t === 'template1' && 'Classic'}
                        {t === 'template2' && 'Modern'}
                        {t === 'template3' && 'Professional'}
                      </p>
                      <p className="text-xs text-gray-600">
                        {t === 'template1' && 'Traditional format with serif fonts'}
                        {t === 'template2' && 'Contemporary with colored sections'}
                        {t === 'template3' && 'Minimalist with clean typography'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Resume Preview */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div id="resume-preview" className="bg-white">
                  {renderTemplate(selectedTemplate)}
                </div>

                {optimizedResume && (
                  <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white p-6 flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold">CV optimized and ready!</h3>
                      <p className="text-emerald-100 text-sm">
                        {freeDownloadsUsed >= 2 && !isPremium ? '2 free downloads used. Upgrade to download more.' : 'Free downloads used: ' + freeDownloadsUsed + '/2'}
                      </p>
                    </div>
                    <button
                      onClick={downloadResume}
                      className="bg-white text-emerald-600 hover:bg-emerald-50 px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition"
                    >
                      <Download className="w-5 h-5" /> Download PDF
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-4 justify-between mt-8">
            <button
              onClick={() => setCurrentPage('input')}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:border-gray-400 transition"
            >
              Back to Input
            </button>
            <button
              onClick={() => setCurrentPage('pricing')}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition"
            >
              View Pricing
            </button>
          </div>
        </div>
      )}

      {/* Page: Pricing */}
      {currentPage === 'pricing' && (
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Simple, Flexible Pricing</h2>
            <p className="text-xl text-gray-600">Choose the perfect plan for your job search</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Free Plan */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-gray-400">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Free</h3>
              <p className="text-gray-600 mb-6">Get started</p>
              <div className="mb-6">
                <p className="text-4xl font-black text-gray-900">₹0</p>
                <p className="text-sm text-gray-600">Always free</p>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Build unlimited CVs
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  2 PDF downloads/month
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Basic optimization
                </li>
                <li className="flex items-center gap-3 text-gray-400">
                  <Lock className="w-5 h-5" />
                  Limited templates
                </li>
              </ul>
              <button className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:border-gray-400 transition">
                Current Plan
              </button>
            </div>

            {/* Weekly Plan */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-emerald-600">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Weekly</h3>
              <p className="text-gray-600 mb-6">Quick access</p>
              <div className="mb-6">
                <p className="text-4xl font-black text-gray-900">₹599</p>
                <p className="text-sm text-gray-600">7 days access</p>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Unlimited downloads
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  All templates
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Advanced optimization
                </li>
                <li className="flex items-center gap-3 text-gray-400">
                  <Lock className="w-5 h-5" />
                  Priority support
                </li>
              </ul>
              <button className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition">
                Subscribe Now
              </button>
            </div>

            {/* Monthly Plan */}
            <div className="bg-gradient-to-b from-emerald-50 to-white rounded-xl shadow-xl p-8 border-t-4 border-emerald-700 ring-2 ring-emerald-600">
              <div className="absolute top-0 right-0 bg-emerald-600 text-white px-4 py-1 rounded-bl-lg text-sm font-bold">
                POPULAR
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Monthly</h3>
              <p className="text-gray-600 mb-6">Most popular choice</p>
              <div className="mb-6">
                <p className="text-4xl font-black text-emerald-600">₹1,399</p>
                <p className="text-sm text-gray-600">Per month</p>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Unlimited downloads
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  All templates
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Advanced optimization
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Priority support
                </li>
              </ul>
              <button className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition">
                Subscribe Now
              </button>
            </div>

            {/* Yearly Plan */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-emerald-600">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Yearly</h3>
              <p className="text-gray-600 mb-6">Best value</p>
              <div className="mb-6">
                <p className="text-4xl font-black text-gray-900">₹4,999</p>
                <p className="text-sm text-gray-600">Per year (₹416/mo)</p>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Unlimited downloads
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  All templates
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Advanced optimization
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-green-600" />
                  Priority support
                </li>
              </ul>
              <button className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition">
                Subscribe Now
              </button>
            </div>
          </div>

          {/* Back Button */}
          <div className="flex justify-center mt-12">
            <button
              onClick={() => setCurrentPage('builder')}
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:border-gray-400 transition"
            >
              Back to CV
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p>&copy; 2024 PerfectCV. All rights reserved.</p>
          <p className="text-xs mt-2">Perfect CVs for Perfect Careers | perfectcv.in</p>
        </div>
      </footer>
    </div>
  );
};

export default PerfectCV;
