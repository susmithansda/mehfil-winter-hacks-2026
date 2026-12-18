import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Mehfil {
    // Bits 1 and 2 represent heated seating and a step-free approach.
    static final int[] FEATURES = {3, 1, 2, 0};
    static final int CAPACITY = 6;
    record Party(int size, int needs, int before) {}
    record Key(int index, int seats) {}

    static class Solver {
        final List<Party> parties;
        final Map<Key, Integer> costs = new HashMap<>();
        final int[] used = new int[4];
        final int impossible = 1000;
        final int[] features;
        Solver(List<Party> parties, int[] features) {
            this.parties = parties;
            this.features = features;
        }

        boolean fits(Party p, int t) {
            return (features[t] & p.needs) == p.needs && used[t] + p.size <= CAPACITY;
        }
        int penalty(Party p, int t) { return p.before < 0 || p.before == t ? 0 : 1; }
        int cost(int i) {
            if (i == parties.size()) return 0;
            int seats = 0;
            for (int n : used) seats = seats * 7 + n;
            Key key = new Key(i, seats);
            Integer known = costs.get(key);
            if (known != null) return known;
            Party p = parties.get(i);
            int best = impossible;
            for (int t = 0; t < 4; t++) {
                if (!fits(p, t)) continue;
                used[t] += p.size;
                best = Math.min(best, penalty(p, t) + cost(i + 1));
                used[t] -= p.size;
                if (best == 0) break;
            }
            costs.put(key, best);
            return best;
        }
        int[] solve() {
            if (cost(0) >= impossible) return null;
            int[] tables = new int[parties.size()];
            for (int i = 0; i < parties.size(); i++) {
                Party p = parties.get(i);
                int best = cost(i);
                // On ties, fill the least specialised compatible table first.
                for (int t : new int[]{3, 2, 1, 0}) {
                    if (!fits(p, t)) continue;
                    used[t] += p.size;
                    if (penalty(p, t) + cost(i + 1) == best) {
                        tables[i] = t;
                        break;
                    }
                    used[t] -= p.size;
                }
            }
            return tables;
        }
    }
    // A capacity deficit is a necessary-condition proof. Whole-party fit still
    // requires the exact solver when all four capacity checks pass.
    static String option(List<Party> parties, int heater) {
        int[] traits = FEATURES.clone();
        if (heater >= 0) traits[heater] |= 1;
        int deficitMask = -1, required = 0, available = 0;
        for (int mask : new int[]{0, 3, 1, 2}) {
            int demand = 0, seats = 0;
            for (Party party : parties) if ((party.needs & mask) == mask) demand += party.size;
            for (int feature : traits) if ((feature & mask) == mask) seats += CAPACITY;
            if (demand > seats) {
                deficitMask = mask;
                required = demand;
                available = seats;
                break;
            }
        }
        int[] plan = deficitMask < 0 ? new Solver(parties, traits).solve() : null;
        return "{\"heater\":" + heater + ",\"plan\":" + Arrays.toString(plan)
            + ",\"mask\":" + deficitMask + ",\"required\":" + required
            + ",\"available\":" + available + "}";
    }

    static void send(HttpExchange x, int code, String type, byte[] bytes) throws IOException {
        x.getResponseHeaders().set("Content-Type", type);
        x.getResponseHeaders().set("Cache-Control", "no-store");
        x.sendResponseHeaders(code, bytes.length);
        try (var out = x.getResponseBody()) { out.write(bytes); }
    }
    static void reply(HttpExchange x, int code, String body) throws IOException {
        send(x, code, "text/plain; charset=utf-8", body.getBytes(StandardCharsets.UTF_8));
    }
    static void serve(HttpExchange x) throws IOException {
        String path = x.getRequestURI().getPath();
        if ((path.equals("/solve") || path.equals("/options")) && x.getRequestMethod().equals("POST")) {
            byte[] bytes = x.getRequestBody().readNBytes(1025);
            if (bytes.length > 1024) { reply(x, 413, "Roster too large."); return; }
            List<Party> parties = new ArrayList<>();
            for (String row : new String(bytes, StandardCharsets.UTF_8).lines().toList()) {
                if (!row.matches("[1-6],[0-3],(-1|[0-3])")) { reply(x, 400, "Invalid party."); return; }
                String[] fields = row.split(",");
                parties.add(new Party(Integer.parseInt(fields[0]), Integer.parseInt(fields[1]), Integer.parseInt(fields[2])));
            }
            if (path.equals("/options")) {
                StringJoiner options = new StringJoiner(",", "[", "]");
                for (int heater : new int[]{-1, 2, 3}) options.add(option(parties, heater));
                send(x, 200, "application/json", options.toString().getBytes(StandardCharsets.UTF_8));
                return;
            }
            if (parties.stream().mapToInt(Party::size).sum() > 24) { reply(x,422,"The guest count exceeds the hall’s 24 seats."); return; }
            int[] plan = new Solver(parties, FEATURES).solve();
            if (plan == null) reply(x, 422, "No table arrangement seats every party together with its requested access and heating.");
            else reply(x, 200, Arrays.toString(plan));
            return;
        }
        if (!x.getRequestMethod().equals("GET")) { reply(x,405,"Method unavailable."); return; }
        if (path.equals("/runtime")) { reply(x,200,System.getProperty("java.vendor.version",System.getProperty("java.vendor"))+" / Java "+Runtime.version().feature()); return; }
        Map<String,String> types = Map.of("/","text/html","/style.css","text/css","/app.js","text/javascript");
        if (!types.containsKey(path)) { reply(x,404,"Page unavailable."); return; }
        Path file = Path.of("web",path.equals("/") ? "index.html" : path.substring(1));
        send(x,200,types.get(path)+"; charset=utf-8",Files.readAllBytes(file));
    }
    public static void main(String[] args) throws IOException {
        int port = args.length == 0 ? 8765 : Integer.parseInt(args[0]);
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1",port),0);
        server.createContext("/", Mehfil::serve);
        server.start();
        System.out.println("Mehfil is ready at http://127.0.0.1:"+port);
    }
}
