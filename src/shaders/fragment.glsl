precision highp float;

uniform float time;
uniform vec2 resolution;
uniform vec4 c;
uniform float maxIter;
uniform float power;
uniform float escapeRadius;
uniform float rotX;
uniform float rotY;
uniform float camDistance;
uniform int formula;
uniform float raySteps;
uniform float detail;
uniform float ambient;
uniform float diffuse;

varying vec2 vUv;

// Rotation matrices
mat3 rotateX(float a) {
    float c = cos(a); float s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
}

mat3 rotateY(float a) {
    float c = cos(a); float s = sin(a);
    return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
}

mat3 rotateZ(float a) {
    float c = cos(a); float s = sin(a);
    return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
}

// Quaternion operations
vec4 qmul(vec4 a, vec4 b) {
    return vec4(
        a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
        a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
        a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
        a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w
    );
}

vec4 qpower(vec4 q, float p) {
    float r = length(q);
    if (r < 0.001) return vec4(0.0);
    
    float theta = acos(clamp(q.w / r, -1.0, 1.0));
    float phi = p * theta;
    float rp = pow(r, p);
    
    vec3 n = normalize(q.xyz);
    if (length(q.xyz) < 0.001) n = vec3(1.0, 0.0, 0.0);
    
    return rp * vec4(cos(phi), sin(phi) * n);
}

// Distance estimators for different fractals
float quatJuliaDE(vec3 pos) {
    vec4 z = vec4(pos, 0.0);
    vec4 dz = vec4(1.0, 0.0, 0.0, 0.0);
    float dr = 1.0;
    
    for (int i = 0; i < 64; i++) {
        if (float(i) >= maxIter) break;
        
        float r = length(z);
        if (r > escapeRadius) break;
        
        // dz = power * z^(power-1) * dz
        dz = power * qmul(qpower(z, power - 1.0), dz);
        
        // z = z^power + c
        z = qpower(z, power) + c;
    }
    
    float r = length(z);
    return 0.5 * log(r) * r / length(dz);
}

float mandelbulbDE(vec3 pos) {
    vec3 z = pos;
    float dr = 1.0;
    float r = 0.0;
    
    for (int i = 0; i < 32; i++) {
        r = length(z);
        if (r > escapeRadius) break;
        
        // Convert to polar coordinates
        float theta = acos(z.z / r);
        float phi = atan(z.y, z.x);
        dr = pow(r, power - 1.0) * power * dr + 1.0;
        
        // Scale and rotate
        float zr = pow(r, power);
        theta = theta * power;
        phi = phi * power;
        
        // Convert back to cartesian
        z = zr * vec3(sin(theta) * cos(phi), sin(phi) * sin(theta), cos(theta));
        z += c.xyz;
    }
    
    return 0.5 * log(r) * r / dr;
}

float mengerSpongeDE(vec3 pos) {
    vec3 z = pos;
    float d = 0.0;
    float s = 1.0;
    
    for (int i = 0; i < 6; i++) {
        z = abs(z);
        if (z.x < z.y) z.xy = z.yx;
        if (z.x < z.z) z.xz = z.zx;
        if (z.y < z.z) z.yz = z.zy;
        
        z = z * 3.0 - 2.0;
        s *= 3.0;
        
        if (z.z < -1.0) z.z += 2.0;
    }
    
    return (length(max(abs(z) - vec3(1.0), 0.0)) - 0.05) / s;
}

float mandelboxDE(vec3 pos) {
    vec4 z = vec4(pos, 1.0);
    float minRadius2 = 0.25;
    float fixedRadius2 = 1.0;
    float scale = 2.0;
    
    for (int i = 0; i < 16; i++) {
        if (length(z.xyz) > escapeRadius) break;
        
        // Box fold
        z.xyz = clamp(z.xyz, -1.0, 1.0) * 2.0 - z.xyz;
        
        // Sphere fold
        float r2 = dot(z.xyz, z.xyz);
        if (r2 < minRadius2) {
            z *= fixedRadius2 / minRadius2;
        } else if (r2 < fixedRadius2) {
            z *= fixedRadius2 / r2;
        }
        
        z = z * scale + vec4(c.xyz, 0.0);
    }
    
    return (length(z.xyz) - 2.0) / z.w;
}

float sierpinskiDE(vec3 pos) {
    vec3 z = pos;
    float r;
    int n = 0;
    
    while (n < 16) {
        if (z.x + z.y < 0.0) z.xy = -z.yx;
        if (z.x + z.z < 0.0) z.xz = -z.zx;
        if (z.y + z.z < 0.0) z.yz = -z.zy;
        
        z = z * 2.0 - vec3(1.0);
        n++;
    }
    
    return (length(z) - 2.0) * pow(2.0, -float(n));
}

float burning3dDE(vec3 pos) {
    vec3 z = pos;
    float dr = 1.0;
    
    for (int i = 0; i < 32; i++) {
        float r = length(z);
        if (r > escapeRadius) break;
        
        // Burning ship variation in 3D
        z = abs(z);
        
        float theta = acos(z.z / r);
        float phi = atan(z.y, z.x);
        dr = pow(r, power - 1.0) * power * dr + 1.0;
        
        float zr = pow(r, power);
        theta = theta * power;
        phi = phi * power;
        
        z = zr * vec3(sin(theta) * cos(phi), sin(phi) * sin(theta), cos(theta));
        z += c.xyz;
    }
    
    float r = length(z);
    return 0.5 * log(r) * r / dr;
}

float tricorn3dDE(vec3 pos) {
    vec3 z = pos;
    float dr = 1.0;
    
    for (int i = 0; i < 32; i++) {
        float r = length(z);
        if (r > escapeRadius) break;
        
        // Conjugate operation for tricorn
        z.y = -z.y;
        z.z = -z.z;
        
        float theta = acos(z.z / r);
        float phi = atan(z.y, z.x);
        dr = pow(r, power - 1.0) * power * dr + 1.0;
        
        float zr = pow(r, power);
        theta = theta * power;
        phi = phi * power;
        
        z = zr * vec3(sin(theta) * cos(phi), sin(phi) * sin(theta), cos(theta));
        z += c.xyz;
    }
    
    float r = length(z);
    return 0.5 * log(r) * r / dr;
}

float nova3dDE(vec3 pos) {
    vec3 z = pos;
    vec3 dz = vec3(1.0, 0.0, 0.0);
    
    for (int i = 0; i < 16; i++) {
        float r = length(z);
        if (r > escapeRadius) break;
        
        // Newton's method variation
        vec3 z3 = z * z * z;
        vec3 z2 = z * z;
        dz = 3.0 * z2 * dz;
        
        z = z - (z3 - vec3(1.0)) / (3.0 * z2) + c.xyz;
    }
    
    return length(z) / length(dz);
}

float getDistance(vec3 pos) {
    if (formula == 0) return quatJuliaDE(pos);
    else if (formula == 1) return mandelbulbDE(pos);
    else if (formula == 2) return mengerSpongeDE(pos);
    else if (formula == 3) return mandelboxDE(pos);
    else if (formula == 4) return sierpinskiDE(pos);
    else if (formula == 5) return burning3dDE(pos);
    else if (formula == 6) return tricorn3dDE(pos);
    else if (formula == 7) return nova3dDE(pos);
    return quatJuliaDE(pos);
}

vec3 getNormal(vec3 pos) {
    vec2 e = vec2(detail, 0.0);
    return normalize(vec3(
        getDistance(pos + e.xyy) - getDistance(pos - e.xyy),
        getDistance(pos + e.yxy) - getDistance(pos - e.yxy),
        getDistance(pos + e.yyx) - getDistance(pos - e.yyx)
    ));
}

float raymarch(vec3 ro, vec3 rd) {
    float t = 0.0;
    
    for (int i = 0; i < 256; i++) {
        if (float(i) >= raySteps) break;
        
        vec3 pos = ro + t * rd;
        float d = getDistance(pos);
        
        if (d < detail) return t;
        if (t > 20.0) break;
        
        t += d * 0.7;
    }
    
    return -1.0;
}

vec3 getColor(vec3 pos, vec3 normal, vec3 rd) {
    // Base color based on position and iterations
    vec3 baseColor;
    
    if (formula == 0) {
        // Quaternion Julia coloring
        vec4 z = vec4(pos, 0.0);
        float iter = 0.0;
        for (int i = 0; i < 32; i++) {
            if (length(z) > escapeRadius) break;
            z = qpower(z, power) + c;
            iter += 1.0;
        }
        float t = iter / 32.0;
        baseColor = mix(vec3(0.2, 0.1, 0.8), vec3(1.0, 0.6, 0.1), t);
    } else if (formula == 1) {
        // Mandelbulb coloring
        baseColor = vec3(0.8, 0.4, 0.1);
    } else if (formula == 2) {
        // Menger sponge
        baseColor = vec3(0.6, 0.8, 0.2);
    } else {
        // Default coloring
        baseColor = vec3(0.7, 0.3, 0.8);
    }
    
    // Lighting
    vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
    float diff = max(0.0, dot(normal, lightDir));
    float spec = pow(max(0.0, dot(reflect(-lightDir, normal), -rd)), 32.0);
    
    vec3 color = baseColor * (ambient + diffuse * diff) + vec3(0.3) * spec;
    
    // Ambient occlusion
    float ao = 1.0;
    for (int i = 1; i <= 5; i++) {
        float dist = getDistance(pos + normal * float(i) * detail * 2.0);
        ao -= (float(i) * detail * 2.0 - dist) * 0.1;
    }
    color *= clamp(ao, 0.0, 1.0);
    
    return color;
}

void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    float aspect = resolution.x / resolution.y;
    uv.x *= aspect;
    
    // Camera setup
    vec3 ro = vec3(0.0, 0.0, camDistance);
    vec3 rd = normalize(vec3(uv, -1.0));
    
    // Apply rotations
    mat3 rot = rotateY(rotY) * rotateX(rotX);
    ro = rot * ro;
    rd = rot * rd;
    
    // Raymarch
    float t = raymarch(ro, rd);
    
    vec3 color = vec3(0.0);
    
    if (t > 0.0) {
        vec3 pos = ro + t * rd;
        vec3 normal = getNormal(pos);
        color = getColor(pos, normal, rd);
        
        // Distance fog
        color = mix(color, vec3(0.0), smoothstep(5.0, 15.0, t));
    } else {
        // Background gradient
        float bg = length(uv) * 0.5;
        color = mix(vec3(0.05, 0.05, 0.15), vec3(0.0), bg);
    }
    
    // Gamma correction
    color = pow(color, vec3(0.4545));
    
    gl_FragColor = vec4(color, 1.0);
}