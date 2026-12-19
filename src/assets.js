// The standalone build supplies a data URI table at startup.
export const artFile=name=>window.X_ART?.[name]||'assets/textures/'+name+'.webp';
