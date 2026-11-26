#version 300 es

///////////////////////////////////////////////////////////////////////////////
// gles3_postDefaultRed.vert
// =========================
// post-processing: no effect, single-channel (red) only
//
//  AUTHOR: Song Ho Ahn (song.ahn@gmail.com)
// CREATED: 2017-08-02
// UPDATED: 2026-11-26
///////////////////////////////////////////////////////////////////////////////

// vertex attributes
layout(location=0) in vec2 vertexPosition;     // (x, y)
layout(location=2) in vec2 vertexTexCoord0;    // (s, t)

// uniforms
uniform vec2 screenDimension;

// varying variables
out vec2 texCoord0;         // texture coords

void main(void)
{
    // texture coords
    texCoord0 = vertexTexCoord0;

    // normalized position [-1, 1]
    // assume viewport is set with full dimension (w x h)
    vec2 normalizedPosition = (vertexPosition / screenDimension) * 2.0 - 1.0;
    gl_Position = vec4(normalizedPosition, -1.0, 1.0);  // at the near plane
}
