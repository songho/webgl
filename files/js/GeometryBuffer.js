///////////////////////////////////////////////////////////////////////////////
// GeometryBuffer.js
// =================
// Geometry Buffer for deferred shading with multiple render targets (MRT)
// - color 0: vertex position, 16-bit float
// - color 1: vertex normal, 16-bit float
// - color 2: color (albedo), RGBA
// - depth  : depth and stencil, 24-bit int
//
// It requires OpenGL RC to construct, and and v2.0 for float texture and
// texture_half_float_linear (16-bit) extension
// NOTE: OES_texture_float_linear extension for 32-bit float textture
//
//  AUTHOR: Song Ho Ahn (song.ahn@gmail.com)
// CREATED: 2025-07-04
// UPDATED: 2026-11-23
///////////////////////////////////////////////////////////////////////////////

let GeometryBuffer = function(gl)
{
    this.gl = gl;
    if(gl)
    {
        //this.floatTexSupported = gl.getExtension("EXT_color_buffer_float");
        //if(!this.floatTexSupported)
        //    log("[ERROR] Floating point texture is not supported.");
    }
    else
    {
        log("[ERROR] GeometryBuffer.contructor requires GL context as a param.");
    }

    this.fbo = null;        // id of framebuffer object
    this.position = null;   // id of texture object for positions
    this.normal = null;     // id of texture object for normals
    this.color = null;      // id of texture object for base color (albedo)
    this.depth = null;      // id of texture object for depth and stencil buffer
    this.invalid = true;    // flag for redraw
    this.width = 0;
    this.height = 0;
};

GeometryBuffer.prototype =
{
    init: function(width, height)
    {
        let gl = this.gl;

        // delete the previous buffer objects
        if(this.fbo) gl.deleteFramebuffer(this.fbo);
        if(this.rbo) gl.deleteRenderbuffer(this.tex);
        if(this.position) gl.deleteTexture(this.position);
        if(this.normal) gl.deleteTexture(this.normal);
        if(this.color) gl.deleteTexture(this.color);

        this.invalid = true;
        this.width = width;
        this.height = height;

        this.fbo = gl.createFramebuffer();
        this.gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);

        // attach position texture as half float
        this.position = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.position);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.position, 0);

        // attach normal texture as float
        this.normal = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.normal);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.normal, 0);

        // attach color texture
        this.color = gl.createTexture();
        this.gl.bindTexture(gl.TEXTURE_2D, this.color);
        try {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        } catch(e) {
            let texImage = new WebGLUnsignedByteArray(width * height * 4);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, texImage);
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT2, gl.TEXTURE_2D, this.color, 0);

        // attach depth texture
        this.depth = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.depth);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, width, height, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); // must be integer type (not float)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.depth, 0);

        // check status
        let status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
        switch(status)
        {
        case gl.FRAMEBUFFER_COMPLETE:
            log("GeometryBuffer is initialized successfully: (" + this.width + " x " + this.height + ").");
            break;
        case gl.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:
            throw "GeometryBuffer: FRAMEBUFFER_INCOMPLETE_ATTACHMENT";
            break;
        case gl.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:
            throw "GeometryBuffer: FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT";
            break;
        case gl.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:
            throw "GeometryBuffer: FRAMEBUFFER_INCOMPLETE_DIMENSIONS";
            break;
        case gl.FRAMEBUFFER_UNSUPPORTED:
            throw "GeometryBuffer: FRAMEBUFFER_UNSUPPORTED";
            break;
        default:
            throw "GeometryBuffer: " + status;
        }

        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return this;
    },

    bind: function()
    {
        this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.fbo);
        this.gl.drawBuffers([this.gl.COLOR_ATTACHMENT0, this.gl.COLOR_ATTACHMENT1, this.gl.COLOR_ATTACHMENT2]);
        return this;
    },

    unbind: function()
    {
        this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
        return this;
    }
};
