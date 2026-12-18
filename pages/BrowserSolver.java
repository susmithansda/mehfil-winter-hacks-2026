import java.util.ArrayList;
import java.util.List;
import org.teavm.jso.JSExport;

public class BrowserSolver {
    @JSExport
    public static String options(String payload) {
        List<Mehfil.Party> parties = new ArrayList<>();
        for (String line : payload.split("\n")) {
            if (line.isEmpty()) continue;
            String[] fields = line.split(",");
            parties.add(new Mehfil.Party(Integer.parseInt(fields[0]),
                Integer.parseInt(fields[1]), Integer.parseInt(fields[2])));
        }
        return "[" + Mehfil.option(parties, -1) + "," + Mehfil.option(parties, 2)
            + "," + Mehfil.option(parties, 3) + "]";
    }
}
